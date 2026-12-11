import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function backendOrigin(value) {
  if (!value) throw new Error('Configura ACADEMY_API_ORIGIN con la URL HTTPS del servidor persistente.');
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash || !url.hostname.includes('.') || url.hostname.endsWith('.vercel.app')) {
    throw new Error('ACADEMY_API_ORIGIN requiere un origen HTTPS externo sin rutas ni credenciales.');
  }
  return url.origin;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const origin = backendOrigin(process.env.ACADEMY_API_ORIGIN);
  await mkdir('.vercel/output/static', { recursive: true });
  await writeFile('.vercel/output/config.json', JSON.stringify({
    version: 3,
    routes: [{ src: '/(.*)', dest: origin + '/$1' }]
  }, null, 2) + '\n');
  console.log('Proxy configurado hacia el servidor persistente.');
}
