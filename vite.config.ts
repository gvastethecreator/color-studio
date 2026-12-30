import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';
import 'vite-plus';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const repoSlug = 'color-studio';
const pagesBase = `/${repoSlug}/`;
const pagesSiteUrl = `https://gvastethecreator.github.io/${repoSlug}/`;
const defaultSiteUrl = 'https://color-studio.gvaste.dev/';
const isPagesBuild = process.env.GITHUB_PAGES === 'true';

function normalizeBase(value: string): string {
  if (!value || value === '/') {
    return '/';
  }
  return `/${value.replace(/^\/+|\/+$/g, '')}/`;
}

function normalizeSiteUrl(value: string): string {
  return value.endsWith('/') ? value : `${value}/`;
}

const base = normalizeBase(process.env.SITE_BASE ?? (isPagesBuild ? pagesBase : '/'));
const siteUrl = normalizeSiteUrl(
  process.env.SITE_URL ?? (isPagesBuild ? pagesSiteUrl : defaultSiteUrl),
);

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'site-url-html',
      transformIndexHtml(html) {
        return html.replaceAll('%SITE_URL%', siteUrl);
      },
      writeBundle(options, bundle) {
        const index = bundle['index.html'];
        if (!index || index.type !== 'asset' || typeof index.source !== 'string')
          throw new Error('Missing index.html');
        const es = index.source
          .replace('lang="en"', 'lang="es"')
          .replace(/<script>[^<]*navigator\.languages[^<]*<\/script>/, '')
          .replace(
            /<(?:meta|link|title)\s[^>]*data-es="([^"]+)"[^>]*>(?:[^<]*<\/title>)?/g,
            (tag: string, text: string) =>
              tag.startsWith('<title')
                ? tag.replace(/>[^<]*</, '>' + text + '<')
                : tag.replace(/(content|href)="[^"]*"/, '$1="' + text + '"'),
          );
        const dir = path.join(options.dir ?? 'dist', 'es');
        mkdirSync(dir, { recursive: true });
        writeFileSync(path.join(dir, 'index.html'), es);
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 20021,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 20022,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    reportCompressedSize: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'istanbul',
      reporter: ['text', 'json-summary', 'html', 'lcov'],
      reportsDirectory: './logs/coverage',
      exclude: ['src/test/**', '**/*.d.ts', 'src/components/ui/**', 'src/hooks/**', 'src/main.tsx'],
      thresholds: {
        lines: 73,
        statements: 72,
        functions: 69,
        branches: 55,
      },
    },
  },
  lint: {
    options: { typeAware: true, typeCheck: true },
    ignorePatterns: ['dist/**', 'logs/**', 'node_modules/**', '.agents/**', '.local/**'],
  },
  fmt: {
    semi: true,
    singleQuote: true,
    experimentalSortPackageJson: true,
    ignorePatterns: ['.agents/**', '.local/**', '**/*.md', 'src/kit/**', '.scratch/**'],
  },
  run: {
    cache: {
      scripts: true,
      tasks: true,
    },
  },
  staged: {
    '*.{css,js,json,jsx,md,ts,tsx}': 'vp check --fix',
  },
});
