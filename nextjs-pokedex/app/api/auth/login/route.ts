import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, generateAccessToken, generateRefreshToken, getTokenExpiration } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return apiError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid input data',
        HttpStatus.BAD_REQUEST,
        validation.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }))
      );
    }

    const { email, password } = validation.data;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return apiError(
        ErrorCode.INVALID_CREDENTIALS,
        'Invalid email or password',
        HttpStatus.UNAUTHORIZED
      );
    }

    if (!user.isActive) {
      return apiError(
        ErrorCode.UNAUTHORIZED,
        'Account is inactive',
        HttpStatus.UNAUTHORIZED
      );
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const tokenPayload = {
      sub: user.id,
      email: user.email,
      username: user.username || undefined,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);
    const { accessExpiresIn } = getTokenExpiration();

    const data = {
      user: {
        id: user.id,
        email: user.email,
        username: user.username || undefined,
        display_name: user.displayName || undefined,
        avatar_url: user.avatarUrl || undefined,
        created_at: user.createdAt.toISOString(),
      },
      tokens: {
        access_token: accessToken,
        refresh_token: refreshToken,
        token_type: 'Bearer' as const,
        expires_in: accessExpiresIn,
      },
    };

    return apiSuccess(data);
  } catch (error) {
    console.error('Error logging in:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to login',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
