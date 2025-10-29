import type { Config } from 'tailwindcss';
import designTokens from './design-tokens.json';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: designTokens.colors.brand.primary.base,
          light: designTokens.colors.brand.primary.light,
          dark: designTokens.colors.brand.primary.dark,
        },
        secondary: {
          DEFAULT: designTokens.colors.brand.secondary.base,
          light: designTokens.colors.brand.secondary.light,
          dark: designTokens.colors.brand.secondary.dark,
        },
        success: {
          DEFAULT: designTokens.colors.semantic.success.base,
          light: designTokens.colors.semantic.success.light,
          dark: designTokens.colors.semantic.success.dark,
        },
        warning: {
          DEFAULT: designTokens.colors.semantic.warning.base,
          light: designTokens.colors.semantic.warning.light,
          dark: designTokens.colors.semantic.warning.dark,
        },
        error: {
          DEFAULT: designTokens.colors.semantic.error.base,
          light: designTokens.colors.semantic.error.light,
          dark: designTokens.colors.semantic.error.dark,
        },
        info: {
          DEFAULT: designTokens.colors.semantic.info.base,
          light: designTokens.colors.semantic.info.light,
          dark: designTokens.colors.semantic.info.dark,
        },
        // Pokemon Types
        type: {
          normal: designTokens.colors['pokemon-types'].normal.base,
          fire: designTokens.colors['pokemon-types'].fire.base,
          water: designTokens.colors['pokemon-types'].water.base,
          electric: designTokens.colors['pokemon-types'].electric.base,
          grass: designTokens.colors['pokemon-types'].grass.base,
          ice: designTokens.colors['pokemon-types'].ice.base,
          fighting: designTokens.colors['pokemon-types'].fighting.base,
          poison: designTokens.colors['pokemon-types'].poison.base,
          ground: designTokens.colors['pokemon-types'].ground.base,
          flying: designTokens.colors['pokemon-types'].flying.base,
          psychic: designTokens.colors['pokemon-types'].psychic.base,
          bug: designTokens.colors['pokemon-types'].bug.base,
          rock: designTokens.colors['pokemon-types'].rock.base,
          ghost: designTokens.colors['pokemon-types'].ghost.base,
          dragon: designTokens.colors['pokemon-types'].dragon.base,
          dark: designTokens.colors['pokemon-types'].dark.base,
          steel: designTokens.colors['pokemon-types'].steel.base,
          fairy: designTokens.colors['pokemon-types'].fairy.base,
        },
        // Stats
        stat: {
          hp: designTokens.colors['stat-colors'].hp,
          attack: designTokens.colors['stat-colors'].attack,
          defense: designTokens.colors['stat-colors'].defense,
          'special-attack': designTokens.colors['stat-colors']['special-attack'],
          'special-defense': designTokens.colors['stat-colors']['special-defense'],
          speed: designTokens.colors['stat-colors'].speed,
        },
        // Neutrals
        background: designTokens.colors.neutral.background,
        surface: designTokens.colors.neutral.surface,
        border: designTokens.colors.neutral.border,
        divider: designTokens.colors.neutral.divider,
      },
      fontFamily: {
        sans: ['var(--font-inter)'],
        heading: ['var(--font-rajdhani)'],
      },
      fontSize: designTokens.typography.fontSize,
      borderRadius: designTokens.borderRadius,
      boxShadow: {
        ...designTokens.shadows,
        pokedex: designTokens.shadows.pokedex,
        'card-hover': designTokens.shadows['card-hover'],
      },
    },
  },
  plugins: [],
};

export default config;
