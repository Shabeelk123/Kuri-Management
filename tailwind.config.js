/**
 * Design tokens — "modern fintech" theme.
 *
 * Token NAMES are Material-style and used throughout the app, so the whole UI
 * is re-themed from here:
 *   primary            ink (headings, strong text)
 *   primary-container  brand indigo (buttons, progress, active nav)
 *   secondary          emerald (positive / money-in accents)
 *   surface-*          cool neutral surfaces, white cards on a soft grey page
 *
 * @type {import('tailwindcss').Config}
 */
const sans = ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']

const fontKeys = [
  'headline-xl', 'headline-xl-mobile', 'headline-lg', 'headline-md',
  'numeric-hero', 'numeric-hero-mobile', 'numeric-sub',
  'body-xl', 'body-lg', 'body-md',
  'label-caps', 'label-lg', 'label-md',
]

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // brand
        primary: '#0F172A',
        'on-primary': '#FFFFFF',
        'primary-container': '#4F46E5',
        'on-primary-container': '#C7D2FE',
        'primary-fixed': '#E0E7FF',
        'primary-fixed-dim': '#A5B4FC',
        'on-primary-fixed': '#1E1B4B',
        'on-primary-fixed-variant': '#3730A3',
        'inverse-primary': '#A5B4FC',
        'surface-tint': '#4F46E5',

        // positive / money accent
        secondary: '#047857',
        'on-secondary': '#FFFFFF',
        'secondary-container': '#A7F3D0',
        'on-secondary-container': '#065F46',
        'secondary-fixed': '#D1FAE5',
        'secondary-fixed-dim': '#6EE7B7',
        'on-secondary-fixed': '#022C22',
        'on-secondary-fixed-variant': '#047857',

        tertiary: '#312E81',
        'on-tertiary': '#FFFFFF',
        'tertiary-container': '#1E1B4B',
        'on-tertiary-container': '#A5B4FC',
        'tertiary-fixed': '#E0E7FF',
        'tertiary-fixed-dim': '#A5B4FC',
        'on-tertiary-fixed': '#1E1B4B',
        'on-tertiary-fixed-variant': '#3730A3',

        // neutrals
        background: '#F5F6FA',
        'on-background': '#0F172A',
        surface: '#F5F6FA',
        'surface-bright': '#FFFFFF',
        'surface-dim': '#D5DAE6',
        'surface-variant': '#E4E8F1',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#F1F3F9',
        'surface-container': '#ECEFF6',
        'surface-container-high': '#E4E8F1',
        'surface-container-highest': '#DCE1EC',
        'on-surface': '#0F172A',
        'on-surface-variant': '#475569',
        outline: '#94A3B8',
        'outline-variant': '#CBD5E1',
        'inverse-surface': '#1E293B',
        'inverse-on-surface': '#F1F5F9',

        // status
        error: '#DC2626',
        'on-error': '#FFFFFF',
        'error-container': '#FEE2E2',
        'on-error-container': '#991B1B',
        warning: '#B45309',
        'warning-container': '#FEF3C7',
        'on-warning-container': '#92400E',
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        '2xl': '1.5rem',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)',
        md: '0 2px 4px rgba(15, 23, 42, 0.04), 0 6px 16px rgba(15, 23, 42, 0.08)',
        lg: '0 8px 24px rgba(15, 23, 42, 0.12)',
        brand: '0 6px 16px rgba(79, 70, 229, 0.28)',
      },
      spacing: {
        'space-lg': '1.5rem',
        'space-xs': '0.25rem',
        gutter: '1rem',
        'space-md': '1rem',
        'space-sm': '0.5rem',
        'space-xl': '2rem',
        margin: '1.25rem',
      },
      fontFamily: {
        sans,
        ...Object.fromEntries(fontKeys.map((k) => [k, sans])),
      },
      fontSize: {
        'headline-xl': ['36px', { lineHeight: '44px', letterSpacing: '-0.025em', fontWeight: '800' }],
        'headline-xl-mobile': ['30px', { lineHeight: '38px', letterSpacing: '-0.025em', fontWeight: '800' }],
        'headline-lg': ['24px', { lineHeight: '32px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-md': ['19px', { lineHeight: '26px', letterSpacing: '-0.01em', fontWeight: '700' }],
        'numeric-hero': ['40px', { lineHeight: '48px', letterSpacing: '-0.03em', fontWeight: '800' }],
        'numeric-hero-mobile': ['32px', { lineHeight: '40px', letterSpacing: '-0.03em', fontWeight: '800' }],
        'numeric-sub': ['20px', { lineHeight: '26px', letterSpacing: '-0.01em', fontWeight: '700' }],
        'body-xl': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'body-lg': ['16px', { lineHeight: '24px', fontWeight: '500' }],
        'body-md': ['14px', { lineHeight: '21px', fontWeight: '400' }],
        'label-caps': ['11px', { lineHeight: '14px', letterSpacing: '0.08em', fontWeight: '700' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0', fontWeight: '600' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.01em', fontWeight: '500' }],
      },
      maxWidth: {
        xl: '640px',
      },
    },
  },
  plugins: [],
}
