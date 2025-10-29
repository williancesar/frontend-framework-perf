#!/usr/bin/env node

/**
 * =====================================================
 * Pokémon Data Seeding Script
 * Fetches all 151 Gen 1 Pokémon from PokeAPI
 * Populates PostgreSQL database with complete data
 * =====================================================
 */

const https = require('https');
const { Client } = require('pg');

// Configuration
const POKEAPI_BASE = 'https://pokeapi.co/api/v2';
const GEN1_POKEMON_COUNT = 151;
const BATCH_SIZE = 10;
const DELAY_MS = 100; // Rate limiting

// Database connection
const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'pokedex',
  user: process.env.DB_USER || 'pokedex_user',
  password: process.env.DB_PASSWORD || 'pokedex_pass',
});

// Utility: HTTP GET request
function httpGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

// Utility: Sleep
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Fetch Pokémon data from PokeAPI
async function fetchPokemon(id) {
  console.log(`📡 Fetching Pokémon #${id}...`);
  const pokemon = await httpGet(`${POKEAPI_BASE}/pokemon/${id}`);
  const species = await httpGet(pokemon.species.url);

  return {
    id: pokemon.id,
    national_dex_number: pokemon.id,
    name: pokemon.name,
    height: pokemon.height / 10, // Convert to meters
    weight: pokemon.weight / 10, // Convert to kg
    base_experience: pokemon.base_experience,
    sprite_url: pokemon.sprites.front_default,
    sprite_shiny_url: pokemon.sprites.front_shiny,
    artwork_url: pokemon.sprites.other['official-artwork'].front_default,
    description: species.flavor_text_entries
      .find(entry => entry.language.name === 'en')?.flavor_text
      .replace(/\f/g, ' ').replace(/\n/g, ' ') || '',
    species: species.genera.find(g => g.language.name === 'en')?.genus || '',
    is_legendary: species.is_legendary,
    is_mythical: species.is_mythical,
    types: pokemon.types.map(t => ({
      name: t.type.name,
      slot: t.slot
    })),
    abilities: pokemon.abilities.map(a => ({
      name: a.ability.name,
      is_hidden: a.is_hidden,
      slot: a.slot
    })),
    stats: pokemon.stats.reduce((acc, s) => {
      const statName = s.stat.name
        .replace('special-attack', 'special_attack')
        .replace('special-defense', 'special_defense');
      acc[statName] = s.base_stat;
      return acc;
    }, {})
  };
}

// Insert Pokémon into database
async function insertPokemon(pokemon) {
  await client.query('BEGIN');

  try {
    // Insert Pokémon
    await client.query(`
      INSERT INTO pokemon (
        id, national_dex_number, name, height, weight,
        base_experience, sprite_url, sprite_shiny_url,
        artwork_url, description, species,
        is_legendary, is_mythical
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        sprite_url = EXCLUDED.sprite_url,
        artwork_url = EXCLUDED.artwork_url
    `, [
      pokemon.id, pokemon.national_dex_number, pokemon.name,
      pokemon.height, pokemon.weight, pokemon.base_experience,
      pokemon.sprite_url, pokemon.sprite_shiny_url, pokemon.artwork_url,
      pokemon.description, pokemon.species,
      pokemon.is_legendary, pokemon.is_mythical
    ]);

    // Insert types
    for (const type of pokemon.types) {
      const typeResult = await client.query(
        'SELECT id FROM types WHERE name = $1',
        [type.name]
      );

      if (typeResult.rows.length > 0) {
        await client.query(`
          INSERT INTO pokemon_types (pokemon_id, type_id, slot)
          VALUES ($1, $2, $3)
          ON CONFLICT (pokemon_id, slot) DO UPDATE SET type_id = EXCLUDED.type_id
        `, [pokemon.id, typeResult.rows[0].id, type.slot]);
      }
    }

    // Insert abilities (if ability exists in abilities table)
    for (const ability of pokemon.abilities) {
      const abilityResult = await client.query(
        'SELECT id FROM abilities WHERE name = $1',
        [ability.name]
      );

      if (abilityResult.rows.length > 0) {
        await client.query(`
          INSERT INTO pokemon_abilities (pokemon_id, ability_id, is_hidden, slot)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (pokemon_id, slot) DO UPDATE SET
            ability_id = EXCLUDED.ability_id,
            is_hidden = EXCLUDED.is_hidden
        `, [pokemon.id, abilityResult.rows[0].id, ability.is_hidden, ability.slot]);
      }
    }

    // Insert stats
    await client.query(`
      INSERT INTO stats (
        pokemon_id, hp, attack, defense,
        special_attack, special_defense, speed
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (pokemon_id) DO UPDATE SET
        hp = EXCLUDED.hp,
        attack = EXCLUDED.attack,
        defense = EXCLUDED.defense,
        special_attack = EXCLUDED.special_attack,
        special_defense = EXCLUDED.special_defense,
        speed = EXCLUDED.speed
    `, [
      pokemon.id,
      pokemon.stats.hp,
      pokemon.stats.attack,
      pokemon.stats.defense,
      pokemon.stats.special_attack,
      pokemon.stats.special_defense,
      pokemon.stats.speed
    ]);

    await client.query('COMMIT');
    console.log(`✅ Inserted Pokémon #${pokemon.id} - ${pokemon.name}`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(`❌ Failed to insert Pokémon #${pokemon.id}:`, error.message);
    throw error;
  }
}

// Seed abilities from PokeAPI
async function seedAbilities() {
  console.log('\n🔧 Seeding abilities...');

  const abilitiesData = await httpGet(`${POKEAPI_BASE}/ability?limit=300`);
  let count = 0;

  for (const abilityRef of abilitiesData.results.slice(0, 50)) {
    try {
      const ability = await httpGet(abilityRef.url);
      const description = ability.effect_entries
        .find(e => e.language.name === 'en')?.short_effect || '';

      await client.query(`
        INSERT INTO abilities (id, name, description, generation)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (id) DO UPDATE SET
          description = EXCLUDED.description
      `, [ability.id, ability.name, description, ability.generation.url.split('/').slice(-2, -1)[0]]);

      count++;
    } catch (error) {
      console.warn(`⚠️  Failed to fetch ability ${abilityRef.name}`);
    }

    await sleep(DELAY_MS);
  }

  console.log(`✅ Seeded ${count} abilities`);
}

// Main seeding function
async function main() {
  console.log('🚀 Starting Pokémon database seeding...\n');

  try {
    // Connect to database
    await client.connect();
    console.log('✅ Connected to database\n');

    // Check if data already exists
    const countResult = await client.query('SELECT COUNT(*) FROM pokemon');
    const existingCount = parseInt(countResult.rows[0].count);

    if (existingCount >= GEN1_POKEMON_COUNT) {
      console.log(`ℹ️  Database already has ${existingCount} Pokémon`);
      console.log('🔄 Re-running will update existing data\n');
    }

    // Seed abilities first
    await seedAbilities();

    // Seed all Gen 1 Pokémon in batches
    console.log(`\n📦 Seeding ${GEN1_POKEMON_COUNT} Gen 1 Pokémon...\n`);

    for (let i = 1; i <= GEN1_POKEMON_COUNT; i += BATCH_SIZE) {
      const batch = [];

      for (let j = i; j < i + BATCH_SIZE && j <= GEN1_POKEMON_COUNT; j++) {
        batch.push(fetchPokemon(j));
      }

      const pokemonData = await Promise.all(batch);

      for (const pokemon of pokemonData) {
        await insertPokemon(pokemon);
        await sleep(DELAY_MS);
      }

      console.log(`📊 Progress: ${Math.min(i + BATCH_SIZE - 1, GEN1_POKEMON_COUNT)}/${GEN1_POKEMON_COUNT}\n`);
    }

    // Refresh materialized view
    console.log('\n🔄 Refreshing materialized view...');
    await client.query('REFRESH MATERIALIZED VIEW CONCURRENTLY pokemon_complete');

    console.log('\n✅ Seeding complete!');
    console.log(`📊 Total Pokémon: ${GEN1_POKEMON_COUNT}`);

    // Print statistics
    const stats = await client.query(`
      SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE is_legendary) as legendary,
        COUNT(*) FILTER (WHERE is_mythical) as mythical
      FROM pokemon
    `);

    console.log(`📈 Statistics:`);
    console.log(`   Total: ${stats.rows[0].total}`);
    console.log(`   Legendary: ${stats.rows[0].legendary}`);
    console.log(`   Mythical: ${stats.rows[0].mythical}`);

  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

module.exports = { main };
