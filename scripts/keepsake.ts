import { build, type Plugin } from 'vite';

// Build the same React greeting as a single, offline HTML file. Vite library mode
// embeds font assets in its CSS. The browser supplies the private card data.
async function template() {
  const result = await build({
    configFile: false, oxc: { jsx: { development: false } }, publicDir: false, logLevel: 'error',
    define: { 'process.env.NODE_ENV': '"production"' },
    build: {
      lib: { entry: 'src/pages/birthday/keepsake.tsx', formats: ['iife'], name: 'Wishly' },
      write: false, target: 'es2020', cssCodeSplit: false,
    },
  });
  const bundle = Array.isArray(result) ? result[0] : result;
  if (!('output' in bundle)) throw new Error('Missing birthday card output');
  const code = bundle.output.find(file => file.type === 'chunk');
  const style = bundle.output.find(file => file.type === 'asset' && file.fileName.endsWith('.css'));
  if (!code || style?.type !== 'asset') throw new Error('Incomplete birthday card');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Happy Birthday!</title><style>${style.source}</style></head>
    <body><div id="root"></div><script id="card-data" type="application/json">__CARD_DATA__</script>
    <script>${code.code.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
}

export function keepsake(): Plugin {
  const fileName = 'birthday-template.txt';
  return {
    name: 'birthday-keepsake',
    configureServer(server) {
      server.middlewares.use('/' + fileName, async (_req, res, next) => {
        try {
          res.setHeader('Content-Type', 'text/plain;charset=utf-8');
          res.end(await template());
        } catch (error) { next(error); }
      });
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName, source: await template() });
    },
  };
}
