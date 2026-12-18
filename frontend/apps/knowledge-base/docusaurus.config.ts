import type * as Preset from '@docusaurus/preset-classic';
import type {Config} from '@docusaurus/types';

const config: Config = {
  title: 'ForkFull Knowledge Base',
  tagline: 'How ForkFull is built',
  favicon: 'img/favicon.svg',

  future: {
    v4: true,
  },

  // Placeholder until the site is hosted somewhere.
  url: 'http://localhost',
  baseUrl: '/',

  onBrokenLinks: 'throw',

  // Draws the mermaid code blocks as diagrams.
  markdown: {
    mermaid: true,
  },
  themes: ['@docusaurus/theme-mermaid'],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'ForkFull Knowledge Base',
      logo: {
        alt: '',
        src: 'img/favicon.svg',
      },
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
