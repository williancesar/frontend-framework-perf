# Authentication & Authorization Guide

## Overview
This guide covers JWT-based authentication for the Pokédex API with access and refresh token patterns. All three frameworks (Next.js, NestJS, SvelteKit) should implement the same authentication flow.

---

## Authentication Flow Diagram

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Redis
    participant DB

    Note over Client,DB: Registration Flow
    Client->>API: POST /api/auth/register
    API->>DB: Check if email exists
    DB-->>API: Not found
    API->>DB: Hash password (bcrypt)
    API->>DB: Create user record
    DB-->>API: User created
    API->>API: Generate JWT tokens
    API->>Redis: Store refresh token
    API-->>Client: { user, tokens }

    Note over Client,DB: Login Flow
    Client->>API: POST /api/auth/login
    API->>DB: Find user by email
    DB-->>API: User record
    API->>API: Verify password (bcrypt)
    API->>API: Generate JWT tokens
    API->>Redis: Store refresh token
    API-->>Client: { user, tokens }

    Note over Client,DB: Protected Request Flow
    Client->>API: GET /api/favorites (with Bearer token)
    API->>API: Verify JWT signature
    API->>API: Check token expiration
    API->>DB: Fetch user favorites
    DB-->>API: Favorites data
    API-->>Client: { success: true, data: [...] }

    Note over Client,DB: Token Refresh Flow
    Client->>API: POST /api/auth/refresh
    API->>Redis: Verify refresh token exists
    Redis-->>API: Token valid
    API->>API: Verify refresh token signature
    API->>API: Generate new access token
    API->>Redis: Store new refresh token
    API-->>Client: { tokens }

    Note over Client,DB: Logout Flow
    Client->>API: POST /api/auth/logout
    API->>Redis: Delete refresh token
    Redis-->>API: Deleted
    API-->>Client: { success: true }
```

---

## Token Strategy

### Access Token
- **Purpose**: Short-lived token for API authentication
- **Expiration**: 1 hour (3600 seconds)
- **Storage**: Client-side (memory, localStorage, or httpOnly cookie)
- **Claims**:
  ```json
  {
    "sub": "user-uuid",
    "email": "trainer@pokedex.dev",
    "username": "ashketchum",
    "iat": 1234567890,
    "exp": 1234571490,
    "type": "access"
  }
  ```

### Refresh Token
- **Purpose**: Long-lived token for obtaining new access tokens
- **Expiration**: 7 days (604800 seconds)
- **Storage**:
  - Client: httpOnly cookie (preferred) or secure localStorage
  - Server: Redis for validation and revocation
- **Claims**:
  ```json
  {
    "sub": "user-uuid",
    "iat": 1234567890,
    "exp": 1234571490,
    "type": "refresh",
    "jti": "unique-token-id"
  }
  ```

---

## Password Security

### Hashing Algorithm: bcrypt

```typescript
import bcrypt from 'bcrypt';

// Hash password on registration
async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

// Verify password on login
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

### Password Requirements

- Minimum length: 8 characters
- Must contain: uppercase, lowercase, number, special character (optional but recommended)
- Validation regex: `/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/`

---

## JWT Implementation

### Token Generation

```typescript
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

interface TokenPayload {
  sub: string;
  email: string;
  username?: string;
  type: 'access' | 'refresh';
}

// Generate access token
function generateAccessToken(user: User): string {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    username: user.username,
    type: 'access',
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '1h',
  });
}

// Generate refresh token
function generateRefreshToken(user: User): string {
  const payload: TokenPayload & { jti: string } = {
    sub: user.id,
    email: user.email,
    type: 'refresh',
    jti: uuidv4(), // Unique token ID for revocation
  };

  return jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: '7d',
  });
}

// Generate both tokens
function generateTokens(user: User): AuthTokens {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    token_type: 'Bearer',
    expires_in: 3600,
  };
}
```

### Token Verification

```typescript
// Verify access token
function verifyAccessToken(token: string): JwtPayload {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;

    if (payload.type !== 'access') {
      throw new Error('Invalid token type');
    }

    return payload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token');
    }
    throw error;
  }
}

// Verify refresh token
function verifyRefreshToken(token: string): JwtPayload {
  try {
    const payload = jwt.verify(token, JWT_REFRESH_SECRET) as JwtPayload;

    if (payload.type !== 'refresh') {
      throw new Error('Invalid token type');
    }

    return payload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Refresh token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid refresh token');
    }
    throw error;
  }
}
```

---

## Refresh Token Management (Redis)

### Store Refresh Token

```typescript
import { redis } from './redis';

async function storeRefreshToken(userId: string, token: string, jti: string): Promise<void> {
  const key = `refresh_token:${userId}:${jti}`;
  const ttl = 7 * 24 * 60 * 60; // 7 days in seconds

  await redis.setex(key, ttl, token);
}
```

### Validate Refresh Token

```typescript
async function validateRefreshToken(userId: string, jti: string): Promise<boolean> {
  const key = `refresh_token:${userId}:${jti}`;
  const exists = await redis.exists(key);
  return exists === 1;
}
```

### Revoke Refresh Token (Logout)

```typescript
async function revokeRefreshToken(userId: string, jti: string): Promise<void> {
  const key = `refresh_token:${userId}:${jti}`;
  await redis.del(key);
}

// Revoke all user tokens (for security events)
async function revokeAllUserTokens(userId: string): Promise<void> {
  const pattern = `refresh_token:${userId}:*`;
  const keys = await redis.keys(pattern);

  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
```

---

## Framework-Specific Implementations

### Next.js (App Router)

#### Middleware for Protected Routes

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAccessToken } from '@/lib/auth';

export function middleware(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');

  if (!token) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'No token provided' } },
      { status: 401 }
    );
  }

  try {
    const payload = verifyAccessToken(token);

    // Add user info to headers for route handlers
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', payload.sub);
    requestHeaders.set('x-user-email', payload.email);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid token' } },
      { status: 401 }
    );
  }
}

export const config = {
  matcher: ['/api/favorites/:path*', '/api/auth/me', '/api/auth/logout'],
};
```

#### API Route Examples

```typescript
// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, verifyPassword, generateTokens } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Find user
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
        { status: 401 }
      );
    }

    // Verify password
    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
        { status: 401 }
      );
    }

    // Generate tokens
    const tokens = generateTokens(user);

    // Store refresh token
    const refreshPayload = verifyRefreshToken(tokens.refresh_token);
    await storeRefreshToken(user.id, tokens.refresh_token, refreshPayload.jti);

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          display_name: user.display_name,
        },
        tokens,
      },
      meta: {},
      error: null,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Server error' } },
      { status: 500 }
    );
  }
}
```

---

### NestJS

#### Auth Guard

```typescript
// auth.guard.ts
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('No token provided');
    }

    const token = authHeader.substring(7);

    try {
      const payload = this.authService.verifyAccessToken(token);
      request.user = payload; // Attach user to request
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

#### Auth Controller

```typescript
// auth.controller.ts
import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './auth.guard';
import { LoginDto, RegisterDto } from './dto';

@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const result = await this.authService.register(dto);
    return {
      success: true,
      data: result,
      meta: {},
      error: null,
    };
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    const result = await this.authService.login(dto);
    return {
      success: true,
      data: result,
      meta: {},
      error: null,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Request() req) {
    await this.authService.logout(req.user.sub);
    return {
      success: true,
      data: { message: 'Logged out successfully' },
      meta: {},
      error: null,
    };
  }
}
```

---

### SvelteKit

#### Hooks for Authentication

```typescript
// src/hooks.server.ts
import type { Handle } from '@sveltejs/kit';
import { verifyAccessToken } from '$lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
  const authHeader = event.request.headers.get('authorization');

  // Check if this is a protected route
  if (event.url.pathname.startsWith('/api/favorites') ||
      event.url.pathname === '/api/auth/me' ||
      event.url.pathname === '/api/auth/logout') {

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'No token provided' }
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.substring(7);

    try {
      const payload = verifyAccessToken(token);
      event.locals.user = payload; // Attach user to locals
    } catch (error) {
      return new Response(
        JSON.stringify({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Invalid token' }
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  return resolve(event);
};
```

#### API Route Example

```typescript
// src/routes/api/auth/login/+server.ts
import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { login } from '$lib/server/auth';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const { email, password } = await request.json();
    const result = await login(email, password);

    return json({
      success: true,
      data: result,
      meta: {},
      error: null,
    });
  } catch (error) {
    return json(
      {
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' }
      },
      { status: 401 }
    );
  }
};
```

---

## Rate Limiting

### Implementation with Redis

```typescript
import { redis } from './redis';

interface RateLimitConfig {
  windowMs: number;  // Time window in milliseconds
  maxRequests: number;  // Max requests per window
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
  default: { windowMs: 60 * 1000, maxRequests: 100 },  // 100 req/min
  authenticated: { windowMs: 60 * 60 * 1000, maxRequests: 1000 },  // 1000 req/hour
  auth: { windowMs: 15 * 60 * 1000, maxRequests: 5 },  // 5 login attempts per 15 min
};

async function checkRateLimit(
  identifier: string,  // IP address or user ID
  limitType: keyof typeof RATE_LIMITS
): Promise<{ allowed: boolean; remaining: number; reset: number }> {
  const config = RATE_LIMITS[limitType];
  const key = `rate_limit:${limitType}:${identifier}`;

  // Increment counter
  const current = await redis.incr(key);

  // Set expiration on first request
  if (current === 1) {
    await redis.expire(key, Math.ceil(config.windowMs / 1000));
  }

  // Get TTL
  const ttl = await redis.ttl(key);
  const reset = Math.floor(Date.now() / 1000) + ttl;

  return {
    allowed: current <= config.maxRequests,
    remaining: Math.max(0, config.maxRequests - current),
    reset,
  };
}

// Middleware usage
async function rateLimitMiddleware(req, res, next) {
  const identifier = req.user?.id || req.ip;
  const limitType = req.user ? 'authenticated' : 'default';

  const result = await checkRateLimit(identifier, limitType);

  // Add headers
  res.setHeader('X-RateLimit-Limit', RATE_LIMITS[limitType].maxRequests);
  res.setHeader('X-RateLimit-Remaining', result.remaining);
  res.setHeader('X-RateLimit-Reset', result.reset);

  if (!result.allowed) {
    return res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests',
      },
    });
  }

  next();
}
```

---

## Security Best Practices

### 1. Environment Variables
```env
JWT_SECRET=<strong-random-secret-min-32-chars>
JWT_REFRESH_SECRET=<different-strong-random-secret>
REDIS_URL=redis://localhost:6379
DATABASE_URL=postgresql://user:pass@localhost:5432/pokedex
```

### 2. HTTPS Only
- Enforce HTTPS in production
- Set `Secure` flag on cookies
- Use HSTS headers

### 3. CORS Configuration
```typescript
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
  optionsSuccessStatus: 200,
};
```

### 4. Input Validation
```typescript
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/),
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/).optional(),
  display_name: z.string().max(100).optional(),
});
```

### 5. Error Messages
- Don't reveal whether email exists during login
- Use generic "Invalid credentials" messages
- Log failed attempts for security monitoring

### 6. Token Rotation
- Generate new refresh token on each refresh
- Revoke old refresh token
- Detect token reuse (possible attack)

---

## Testing Authentication

### Unit Tests

```typescript
describe('Authentication', () => {
  describe('Token Generation', () => {
    it('should generate valid access token', () => {
      const user = { id: '123', email: 'test@test.com' };
      const token = generateAccessToken(user);
      const payload = verifyAccessToken(token);

      expect(payload.sub).toBe(user.id);
      expect(payload.email).toBe(user.email);
      expect(payload.type).toBe('access');
    });

    it('should reject expired token', async () => {
      // Create token that expires immediately
      const token = jwt.sign({ sub: '123' }, JWT_SECRET, { expiresIn: '1ms' });

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(() => verifyAccessToken(token)).toThrow('Token expired');
    });
  });

  describe('Password Hashing', () => {
    it('should hash and verify password', async () => {
      const password = 'TestPass123!';
      const hash = await hashPassword(password);

      expect(hash).not.toBe(password);
      expect(await verifyPassword(password, hash)).toBe(true);
      expect(await verifyPassword('wrong', hash)).toBe(false);
    });
  });
});
```

### Integration Tests

```typescript
describe('Auth API', () => {
  it('should register new user', async () => {
    const response = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'newuser@test.com',
        password: 'TestPass123!',
      }),
    });

    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.tokens.access_token).toBeDefined();
  });

  it('should login existing user', async () => {
    // ... similar to register
  });

  it('should access protected route with valid token', async () => {
    // Login first
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com', password: 'TestPass123!' }),
    });

    const { data } = await loginResponse.json();
    const token = data.tokens.access_token;

    // Access protected route
    const response = await fetch('http://localhost:3000/api/favorites', {
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(response.status).toBe(200);
  });
});
```

---

## Summary

- **JWT tokens** for stateless authentication
- **Access + Refresh** token pattern for security and UX
- **Redis storage** for refresh token validation and revocation
- **bcrypt** for password hashing
- **Rate limiting** to prevent brute force attacks
- **Consistent error handling** across all endpoints
- **Framework-agnostic** patterns adaptable to Next.js, NestJS, and SvelteKit