import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        // Vercel serves public/** through its static CDN; Express static middleware
        // is not used for these files. Clean previous generated bundles before Vite
        // copies public/ into dist so old hashed assets cannot accumulate.
        configResolved(): void {
          const publicAssetsDir = path.resolve(__dirname, 'public/assets');
          if (fs.existsSync(publicAssetsDir)) {
            for (const entry of fs.readdirSync(publicAssetsDir)) {
              if (entry !== 'aistudio') {
                fs.rmSync(path.join(publicAssetsDir, entry), {recursive: true, force: true});
              }
            }
          }
          fs.rmSync(path.resolve(__dirname, 'public/src/assets'), {recursive: true, force: true});
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Publish Vite's hashed JS/CSS and unbundled source images to Vercel's
          // public static directory so they are served by the CDN, not Express.
          const distBundledAssets = path.resolve(distDir, 'assets');
          const publicAssetsDir = path.resolve(__dirname, 'public/assets');
          if (fs.existsSync(distBundledAssets)) {
            fs.rmSync(publicAssetsDir, {recursive: true, force: true});
            fs.cpSync(distBundledAssets, publicAssetsDir, {recursive: true, force: true});
          }
          if (fs.existsSync(distAssets)) {
            const publicSrcAssets = path.resolve(__dirname, 'public/src/assets');
            fs.rmSync(publicSrcAssets, {recursive: true, force: true});
            fs.mkdirSync(path.dirname(publicSrcAssets), {recursive: true});
            fs.cpSync(distAssets, publicSrcAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
