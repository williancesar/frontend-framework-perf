/**
 * SvelteKit Server Hooks
 * Handles authentication, rate limiting, and request logging
 */

import type { Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { verifyAccessToken, extractBearerToken } from '$lib/server/auth';
import { checkRateLimit, getClientIdentifier } from '$lib/server/rate-limit';
import { ErrorResponses, addRateLimitHeaders } from '$lib/server/response';

// Protected routes that require authentication
const PROTECTED_ROUTES = [
	'/api/favorites',
	'/api/auth/me',
	'/api/auth/logout'
];

// Routes with special rate limiting
const AUTH_ROUTES = [
	'/api/auth/register',
	'/api/auth/login',
	'/api/auth/refresh'
];

const SEARCH_ROUTES = [
	'/api/pokemon/search'
];

// Authentication middleware
const authenticationHandle: Handle = async ({ event, resolve }) => {
	const { url, request } = event;

	// Check if route is protected
	const isProtected = PROTECTED_ROUTES.some(route =>
		url.pathname.startsWith(route)
	);

	if (isProtected) {
		const authHeader = request.headers.get('authorization');
		const token = extractBearerToken(authHeader);

		if (!token) {
			return ErrorResponses.unauthorized('No token provided');
		}

		try {
			const payload = verifyAccessToken(token);
			// Attach user info to event.locals for use in endpoints
			event.locals.user = payload;
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Invalid token';
			return ErrorResponses.unauthorized(message);
		}
	} else if (url.pathname.startsWith('/api/')) {
		// For non-protected API routes, still try to parse token if present
		const authHeader = request.headers.get('authorization');
		const token = extractBearerToken(authHeader);

		if (token) {
			try {
				const payload = verifyAccessToken(token);
				event.locals.user = payload;
			} catch (error) {
				// Don't block request, just don't attach user
			}
		}
	}

	return resolve(event);
};

// Rate limiting middleware
const rateLimitHandle: Handle = async ({ event, resolve }) => {
	const { url, request, getClientAddress } = event;

	// Only apply rate limiting to API routes
	if (url.pathname.startsWith('/api/')) {
		const identifier = getClientIdentifier(request, getClientAddress());

		// Determine rate limit type
		let limitType: 'default' | 'auth' | 'search' = 'default';

		if (AUTH_ROUTES.some(route => url.pathname.startsWith(route))) {
			limitType = 'auth';
		} else if (SEARCH_ROUTES.some(route => url.pathname.startsWith(route))) {
			limitType = 'search';
		}

		// Check rate limit
		const rateLimitResult = await checkRateLimit(identifier, limitType);

		if (!rateLimitResult.allowed) {
			const response = ErrorResponses.tooManyRequests(
				'Rate limit exceeded. Please try again later.'
			);
			return addRateLimitHeaders(
				response,
				rateLimitResult.limit,
				rateLimitResult.remaining,
				rateLimitResult.reset
			);
		}

		// Add rate limit headers to response
		const response = await resolve(event);
		return addRateLimitHeaders(
			response,
			rateLimitResult.limit,
			rateLimitResult.remaining,
			rateLimitResult.reset
		);
	}

	return resolve(event);
};

// Request logging middleware
const loggingHandle: Handle = async ({ event, resolve }) => {
	const start = Date.now();
	const { url, request } = event;

	const response = await resolve(event);

	const duration = Date.now() - start;

	// Log API requests
	if (url.pathname.startsWith('/api/')) {
		console.log({
			method: request.method,
			path: url.pathname,
			status: response.status,
			duration: `${duration}ms`,
			timestamp: new Date().toISOString()
		});
	}

	return response;
};

// CORS middleware
const corsHandle: Handle = async ({ event, resolve }) => {
	const { request } = event;

	// Handle OPTIONS request for CORS preflight
	if (request.method === 'OPTIONS') {
		return new Response(null, {
			headers: {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization',
				'Access-Control-Max-Age': '86400'
			}
		});
	}

	const response = await resolve(event);

	// Add CORS headers to all responses
	response.headers.set('Access-Control-Allow-Origin', '*');
	response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
	response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

	return response;
};

// Combine all middleware using sequence
export const handle = sequence(
	corsHandle,
	loggingHandle,
	rateLimitHandle,
	authenticationHandle
);
