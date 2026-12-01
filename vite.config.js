import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * 在 singlefile (隨身碟單檔版) 模式下，將 public/assets/*.png
 * 直接轉成 Base64 Data URL 內嵌進產出的 HTML / JS，並避免複製多餘靜態檔。
 */
function inlinePublicAssetsPlugin() {
  return {
    name: 'inline-public-assets-singlefile',
    apply: 'build',
    generateBundle(_options, bundle) {
      const publicDir = path.resolve(process.cwd(), 'public');
      const assetsDir = path.join(publicDir, 'assets');
      const dataMap = new Map();

      if (fs.existsSync(assetsDir)) {
        for (const file of fs.readdirSync(assetsDir)) {
          if (!file.toLowerCase().endsWith('.png')) continue;
          const buf = fs.readFileSync(path.join(assetsDir, file));
          dataMap.set(`/assets/${file}`, `data:image/png;base64,${buf.toString('base64')}`);
        }
      }

      for (const iconName of ['pwa-192x192.png', 'apple-touch-icon.png']) {
        const iconPath = path.join(publicDir, iconName);
        if (fs.existsSync(iconPath)) {
          const buf = fs.readFileSync(iconPath);
          dataMap.set(`/${iconName}`, `data:image/png;base64,${buf.toString('base64')}`);
        }
      }

      const replaceAllAssets = (text) => {
        let result = text;
        for (const [assetPath, dataUrl] of dataMap.entries()) {
          result = result.split(assetPath).join(dataUrl);
        }
        return result;
      };

      for (const output of Object.values(bundle)) {
        if (output.type === 'chunk' && typeof output.code === 'string') {
          output.code = replaceAllAssets(output.code);
        } else if (output.type === 'asset' && typeof output.source === 'string') {
          output.source = replaceAllAssets(output.source);
        }
      }
    },
  };
}

function pwaStubForSinglefilePlugin() {
  const virtualId = 'virtual:pwa-register';
  const resolvedId = '\0' + virtualId;
  return {
    name: 'pwa-stub-singlefile',
    resolveId(id) {
      if (id === virtualId) return resolvedId;
    },
    load(id) {
      if (id === resolvedId) return 'export function registerSW() {}';
    },
  };
}

export default defineConfig(({ mode }) => {
  const isSingleFile = mode === 'singlefile';

  return {
    base: isSingleFile ? './' : '/',
    plugins: [
      tailwindcss(),
      !isSingleFile &&
        VitePWA({
          registerType: 'autoUpdate',
          includeAssets: [
            'pwa-192x192.png',
            'pwa-512x512.png',
            'apple-touch-icon.png',
            'assets/*.png',
          ],
          manifest: {
            name: '萊莉的情緒夢工廠',
            short_name: '情緒夢工廠',
            description: '萊莉的雙手控制台 — 夢境電影院小一情緒互動教學遊戲',
            theme_color: '#eef3f8',
            background_color: '#eef3f8',
            display: 'standalone',
            orientation: 'any',
            lang: 'zh-Hant',
            start_url: '/',
            icons: [
              {
                src: '/pwa-192x192.png',
                sizes: '192x192',
                type: 'image/png',
              },
              {
                src: '/pwa-512x512.png',
                sizes: '512x512',
                type: 'image/png',
              },
              {
                src: '/pwa-512x512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
              },
            ],
          },
          workbox: {
            globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          },
        }),
      isSingleFile && pwaStubForSinglefilePlugin(),
      isSingleFile && viteSingleFile({ removeViteModuleLoader: true }),
      isSingleFile && inlinePublicAssetsPlugin(),
    ].filter(Boolean),
    build: isSingleFile
      ? {
          outDir: 'dist-usb',
          emptyOutDir: true,
          copyPublicDir: false,
          assetsInlineLimit: 100_000_000,
        }
      : {
          outDir: 'dist',
          emptyOutDir: true,
        },
  };
});
