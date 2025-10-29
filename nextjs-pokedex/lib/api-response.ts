import { NextResponse } from 'next/server';
import { ApiResponse, HttpStatus } from '@/types/api-types';

export function apiSuccess<T>(
  data: T,
  meta: Record<string, any> = {},
  status: number = HttpStatus.OK
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      meta,
      error: null,
    },
    { status }
  );
}

export function apiError(
  code: string,
  message: string,
  status: number = HttpStatus.INTERNAL_SERVER_ERROR,
  details?: any[]
): NextResponse<ApiResponse<null>> {
  return NextResponse.json(
    {
      success: false,
      data: null,
      meta: {},
      error: {
        code,
        message,
        details,
      },
    },
    { status }
  );
}
