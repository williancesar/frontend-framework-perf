import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, generateAccessToken, generateRefreshToken, getTokenExpiration } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be at most 20 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
    .optional(),
  display_name: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = registerSchema.safeParse(body);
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

    const { email, password, username, display_name } = validation.data;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, ...(username ? [{ username }] : [])],
      },
    });

    if (existingUser) {
      const conflictField = existingUser.email === email ? 'email' : 'username';
      return apiError(
        ErrorCode.ALREADY_EXISTS,
        `User with this ${conflictField} already exists`,
        HttpStatus.CONFLICT
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        username: username || null,
        displayName: display_name || null,
        passwordHash,
      },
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

    return apiSuccess(data, {}, HttpStatus.CREATED);
  } catch (error) {
    console.error('Error registering user:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to register user',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
