'use client';

import { useQuery } from '@tanstack/react-query';
import { PokemonSummary, ApiResponse } from '@/types/api-types';

async function fetchPokemon(page: number = 1): Promise<ApiResponse<PokemonSummary[]>> {
  const res = await fetch(`/api/pokemon?page=${page}&limit=20`);
  if (!res.ok) throw new Error('Failed to fetch pokemon');
  return res.json();
}

export default function Home() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['pokemon', 1],
    queryFn: () => fetchPokemon(1),
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-white py-6 shadow-pokedex">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-heading font-bold">Pokédex</h1>
          <p className="text-lg mt-2">Explore all 151 Generation 1 Pokemon</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {isLoading && (
          <div className="text-center py-12">
            <p className="text-lg text-gray-600">Loading Pokemon...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-lg text-error">Failed to load Pokemon</p>
          </div>
        )}

        {data && data.success && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {data.data.map((pokemon) => (
                <a
                  key={pokemon.id}
                  href={`/pokemon/${pokemon.id}`}
                  className="bg-surface rounded-lg shadow-md hover:shadow-card-hover transition-all p-6 hover:scale-105"
                >
                  <div className="flex flex-col items-center">
                    <div className="text-sm text-gray-500 font-mono mb-2">
                      #{pokemon.national_dex_number.toString().padStart(3, '0')}
                    </div>
                    {pokemon.sprite_url && (
                      <img
                        src={pokemon.sprite_url}
                        alt={pokemon.name}
                        className="sprite-medium"
                      />
                    )}
                    <h2 className="text-xl font-heading font-semibold mt-2 capitalize">
                      {pokemon.name}
                    </h2>
                    <div className="flex gap-2 mt-3">
                      {pokemon.types.map((type) => (
                        <span
                          key={type}
                          className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                          style={{
                            backgroundColor: getTypeColor(type),
                          }}
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 text-sm text-gray-600">
                      Base Stat Total: {pokemon.stat_total}
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {data.meta && (
              <div className="mt-8 flex justify-center gap-4">
                <button
                  disabled={!data.meta.has_prev}
                  className="px-6 py-2 bg-primary text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-dark transition"
                >
                  Previous
                </button>
                <span className="px-6 py-2 bg-surface rounded-lg">
                  Page {data.meta.page} of {data.meta.total_pages}
                </span>
                <button
                  disabled={!data.meta.has_next}
                  className="px-6 py-2 bg-primary text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-dark transition"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function getTypeColor(type: string): string {
  const colors: Record<string, string> = {
    normal: '#A8A878',
    fire: '#F08030',
    water: '#6890F0',
    electric: '#F8D030',
    grass: '#78C850',
    ice: '#98D8D8',
    fighting: '#C03028',
    poison: '#A040A0',
    ground: '#E0C068',
    flying: '#A890F0',
    psychic: '#F85888',
    bug: '#A8B820',
    rock: '#B8A038',
    ghost: '#705898',
    dragon: '#7038F8',
    dark: '#705848',
    steel: '#B8B8D0',
    fairy: '#EE99AC',
  };
  return colors[type.toLowerCase()] || '#A8A878';
}
