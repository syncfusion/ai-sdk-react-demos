import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { createAiProxy } from './server/ai-proxy';
import { sdkRoot } from './server/environment.mjs';

export default defineConfig(({ mode }) => {
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ''))) process.env[key] ??= value;
  const proxy = createAiProxy(sdkRoot());
  const generated = resolve('.sample-browser');
  return {
    root: process.cwd(),
    base: './',
    envDir: process.cwd(),
    envPrefix: ['VITE_SYNCFUSION_LICENSE_', 'SYNCFUSION_LICENSE_', 'VITE_ONLINE_DEMO', 'VITE_AI_API_BASE'],
    plugins: [react(), {
      name: 'ai-proxy',
      configureServer: (server) => { server.middlewares.use(proxy); },
      configurePreviewServer: (server) => { server.middlewares.use(proxy); }
    }],
    resolve: {
      dedupe: ['@syncfusion/ej2-base', '@syncfusion/ej2-interactive-chat'],
      alias: [
        { find: /^@syncfusion\/(ej2-(?:base|buttons|notifications|splitbuttons|dropdowns|inputs|popups|navigations|lists))$/, replacement: resolve('node_modules/@syncfusion/$1') },
        { find: '@syncfusion/ej2-material3-theme', replacement: resolve('node_modules/@syncfusion/ej2-material3-theme') },
        { find: '@sample-browser/source', replacement: `${generated}/source.js` },
        { find: '@syncfusion/ai-core/ui', replacement: `${generated}/ai-core-ui.js` },
        { find: '@syncfusion/ai-core/router', replacement: `${generated}/ai-core-router.js` },
        ...['ai-core', 'ai-contract', 'ai-diagnostics', 'ai-governance'].map((name) => ({
          find: `@syncfusion/${name}`, replacement: `${generated}/${name}.js`
        }))
      ]
    },
    build: { outDir: resolve('dist'), emptyOutDir: true },
    server: { host: '127.0.0.1', fs: { allow: [process.cwd()] } },
    preview: { host: '127.0.0.1' }
  };
});
