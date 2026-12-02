import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function staticHeadLinks(): Plugin {
  return {
    name: 'traversal-static-head-links',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const links = [
          '  <link rel="icon" href="../../assets/favicon.png">',
          '  <link rel="apple-touch-icon" href="../../assets/apple-touch-icon.png">',
          '  <link rel="preload" as="image" href="bezel-iphone-white.webp" type="image/webp" fetchpriority="high">',
          '  <link rel="preload" as="image" href="frames/f00.webp" type="image/webp" fetchpriority="high">'
        ].join('\n');
        return html.replace('</head>', `${links}\n</head>`);
      }
    }
  };
}

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react(), staticHeadLinks()],
  build: {
    outDir: '..',
    assetsDir: 'build',
    emptyOutDir: false,
    target: 'es2020'
  }
});
