import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { defineConfig } from 'vite';

/**
 * Generates dist/sw.js with a deterministic content hash covering HTML, hashed JS/CSS,
 * precached images/manifest, and the SW template itself.
 */
function portfolioServiceWorkerPlugin() {
  return {
    name: 'portfolio-sw-precache',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      const assetsDir = path.join(distDir, 'assets');
      if (!fs.existsSync(swPath)) return;

      const hashedBundles = fs.existsSync(assetsDir)
        ? fs
            .readdirSync(assetsDir)
            .filter((f) => /\.(js|css)$/.test(f))
            .sort()
            .map((f) => `/assets/${f}`)
        : [];

      const precacheList = [
        '/',
        '/index.html',
        '/manifest.json',
        '/favicon.svg',
        '/assets/images/portrait-bw.webp',
        '/assets/images/pic2.webp',
        '/assets/images/avatar-wave.webp',
        ...hashedBundles
      ];

      const template = fs.readFileSync(swPath, 'utf8');
      const hash = crypto.createHash('sha256');
      hash.update(template);

      for (const rel of precacheList) {
        if (rel === '/') continue;
        const full = path.join(distDir, rel.replace(/^\//, ''));
        if (fs.existsSync(full)) {
          hash.update(fs.readFileSync(full));
        }
      }

      const cacheName = `piyush-portfolio-${hash.digest('hex').slice(0, 10)}`;
      const output = template
        .replace('__CACHE_NAME__', cacheName)
        .replace('__PRECACHE_ASSETS__', JSON.stringify(precacheList, null, 2));

      fs.writeFileSync(swPath, output, 'utf8');
    }
  };
}

export default defineConfig({
  plugins: [portfolioServiceWorkerPlugin()]
});
