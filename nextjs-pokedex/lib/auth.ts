import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JwtPayload } from '@/types/api-types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-min-32-chars';
const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-min-32-chars';
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '3600'; // 1 hour
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '604800'; // 7 days

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function generateAccessToken(payload: {
  sub: string;
  email: string;
  username?: string;
}): string {
  return jwt.sign(
    {
      ...payload,
      type: 'access',
    },
    JWT_SECRET,
    {
      expiresIn: `${JWT_ACCESS_EXPIRES_IN}s`,
    }
  );
}

export function generateRefreshToken(payload: {
  sub: string;
  email: string;
  username?: string;
}): string {
  return jwt.sign(
    {
      ...payload,
      type: 'refresh',
    },
    JWT_REFRESH_SECRET,
    {
      expiresIn: `${JWT_REFRESH_EXPIRES_IN}s`,
    }
  );
}

export function verifyAccessToken(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    if (decoded.type !== 'access') {
      throw new Error('Invalid token type');
    }
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

export function verifyRefreshToken(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, JWT_REFRESH_SECRET) as JwtPayload;
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
}

export function getTokenExpiration(): {
  accessExpiresIn: number;
  refreshExpiresIn: number;
} {
  return {
    accessExpiresIn: parseInt(JWT_ACCESS_EXPIRES_IN),
    refreshExpiresIn: parseInt(JWT_REFRESH_EXPIRES_IN),
  };
}
