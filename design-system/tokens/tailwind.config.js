/**
 * Pokédex Design System - Tailwind Configuration
 * Import this configuration into your Tailwind setup
 */

const designTokens = require('./design-tokens.json');

module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx,vue,svelte}',
    './app/**/*.{js,jsx,ts,tsx}',
    './pages/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx,vue,svelte}',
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
        // Pokémon Types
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
          low: designTokens.colors['stat-colors'].low,
          medium: designTokens.colors['stat-colors'].medium,
          high: designTokens.colors['stat-colors'].high,
        },
        // Neutrals
        background: designTokens.colors.neutral.background,
        surface: designTokens.colors.neutral.surface,
        border: designTokens.colors.neutral.border,
        divider: designTokens.colors.neutral.divider,
      },
      fontFamily: {
        sans: designTokens.typography.fontFamily.primary.split(',').map(f => f.trim()),
        heading: designTokens.typography.fontFamily.heading.split(',').map(f => f.trim()),
        mono: designTokens.typography.fontFamily.mono.split(',').map(f => f.trim()),
      },
      fontSize: designTokens.typography.fontSize,
      fontWeight: designTokens.typography.fontWeight,
      lineHeight: designTokens.typography.lineHeight,
      letterSpacing: designTokens.typography.letterSpacing,
      spacing: designTokens.spacing,
      borderRadius: designTokens.borderRadius,
      boxShadow: {
        ...designTokens.shadows,
        pokedex: designTokens.shadows.pokedex,
        'card-hover': designTokens.shadows['card-hover'],
      },
      transitionDuration: {
        fast: '150ms',
        base: '250ms',
        slow: '350ms',
        bounce: '500ms',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
      screens: {
        tablet: designTokens.breakpoints.tablet,
        desktop: designTokens.breakpoints.desktop,
        wide: designTokens.breakpoints.wide,
        ultrawide: designTokens.breakpoints.ultrawide,
      },
      zIndex: designTokens.zIndex,
      maxWidth: {
        'card-mobile': designTokens.sizing.card.mobile.width,
        'card-tablet': designTokens.sizing.card.tablet.width,
        'card-desktop': designTokens.sizing.card.desktop.width,
      },
    },
  },
  plugins: [
    // Custom utilities
    function ({ addUtilities }) {
      const newUtilities = {
        '.sprite-small': {
          width: designTokens.sizing.sprite.small,
          height: designTokens.sizing.sprite.small,
        },
        '.sprite-medium': {
          width: designTokens.sizing.sprite.medium,
          height: designTokens.sizing.sprite.medium,
        },
        '.sprite-large': {
          width: designTokens.sizing.sprite.large,
          height: designTokens.sizing.sprite.large,
        },
        '.sprite-xlarge': {
          width: designTokens.sizing.sprite.xlarge,
          height: designTokens.sizing.sprite.xlarge,
        },
        '.card-hover': {
          transform: 'scale(1.02)',
          boxShadow: designTokens.shadows['card-hover'],
        },
        '.pokedex-card': {
          backgroundColor: designTokens.colors.neutral.surface,
          borderRadius: designTokens.borderRadius.lg,
          boxShadow: designTokens.shadows.md,
          transition: `all ${designTokens.transitions.base}`,
        },
        '.type-badge': {
          height: designTokens.sizing.badge.height,
          padding: designTokens.sizing.badge.padding,
          borderRadius: designTokens.borderRadius.full,
          fontSize: designTokens.typography.fontSize.sm,
          fontWeight: designTokens.typography.fontWeight.semibold,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        },
      };
      addUtilities(newUtilities);
    },
  ],
};
