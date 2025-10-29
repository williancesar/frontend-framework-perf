<script lang="ts">
	import { goto } from '$app/navigation';
	import NavBar from '$lib/components/NavBar.svelte';
	import SearchBar from '$lib/components/SearchBar.svelte';
	import PokeGrid from '$lib/components/PokeGrid.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	function handleSearch(query: string) {
		const params = new URLSearchParams(window.location.search);
		if (query) {
			params.set('search', query);
		} else {
			params.delete('search');
		}
		params.set('page', '1');
		goto(`/?${params.toString()}`, { replaceState: true });
	}

	function handleTypeFilter(type: string) {
		const params = new URLSearchParams(window.location.search);
		if (type) {
			params.set('type', type);
		} else {
			params.delete('type');
		}
		params.set('page', '1');
		goto(`/?${params.toString()}`, { replaceState: true });
	}

	function handlePageChange(page: number) {
		const params = new URLSearchParams(window.location.search);
		params.set('page', page.toString());
		goto(`/?${params.toString()}`, { replaceState: true });
	}
</script>

<svelte:head>
	<title>Pokédex - Gen 1 Pokemon</title>
</svelte:head>

<div class="min-h-screen bg-background">
	<NavBar />

	<main class="max-w-7xl mx-auto px-4 py-8">
		<h1 class="text-4xl font-heading font-bold text-center mb-8">Gen 1 Pokédex</h1>

		<div class="mb-8">
			<SearchBar value={data.search} onSearch={handleSearch} />
		</div>

		{#if data.pokemon}
			<PokeGrid pokemon={data.pokemon} />
		{/if}
	</main>
</div>
