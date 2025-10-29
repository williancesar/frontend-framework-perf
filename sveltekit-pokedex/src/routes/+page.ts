/**
 * Home Page Load Function
 * Fetches initial Pokemon list with SSR
 */

import type { PageLoad } from './$types';
import type { ApiResponse, PokemonSummary, PaginationMeta } from '$lib/types';

export const load: PageLoad = async ({ fetch, url }) => {
	// Get query parameters
	const page = url.searchParams.get('page') || '1';
	const search = url.searchParams.get('search') || '';
	const type = url.searchParams.get('type') || '';

	// Build API URL
	const params = new URLSearchParams({
		page,
		limit: '20'
	});

	if (search) {
		params.set('search', search);
	}

	if (type) {
		params.set('type', type);
	}

	try {
		// Fetch Pokemon from API
		const response = await fetch(`/api/pokemon?${params}`);
		const data: ApiResponse<PokemonSummary[]> = await response.json();

		if (!data.success) {
			throw new Error(data.error?.message || 'Failed to fetch Pokemon');
		}

		// Fetch types for filter
		const typesResponse = await fetch('/api/types');
		const typesData: ApiResponse<{ id: number; name: string; color_hex: string }[]> = await typesResponse.json();

		return {
			pokemon: data.data,
			meta: data.meta as PaginationMeta,
			types: typesData.success ? typesData.data : [],
			search,
			selectedType: type
		};
	} catch (error) {
		console.error('Error loading Pokemon:', error);
		return {
			pokemon: [],
			meta: {
				page: 1,
				limit: 20,
				total: 0,
				total_pages: 0,
				has_next: false,
				has_prev: false
			},
			types: [],
			search: '',
			selectedType: ''
		};
	}
};
