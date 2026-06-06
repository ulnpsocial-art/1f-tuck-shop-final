import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

async function startServer() {
  // Define health / API endpoints first
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Tuckshop App API Node',
      timestamp: new Date().toISOString()
    });
  });

  // Default to PRODUCTION mode unless NODE_ENV is explicitly set to 'development' or 'dev'
  const isDevelopment = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'dev';

  if (isDevelopment) {
    console.log('[Server] Starting in DEVELOPMENT mode with dynamic Vite Middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('[Server] Starting in PRODUCTION mode (Default)...');
    
    // Resolve the static files directory containing the compiled UI build output
    // Compiled bundle is at dist/server.cjs, so __dirname is dist, therefore __dirname/client is dist/client
    const clientPath = typeof __dirname !== 'undefined'
      ? path.resolve(__dirname, 'client')
      : path.resolve(process.cwd(), 'dist', 'client');
      
    console.log(`[Server] Explicitly targeting static build folder at: ${clientPath}`);

    // Serve all static elements (JS, CSS, SVGs, images) from the dist/client folder
    app.use(express.static(clientPath, {
      index: 'index.html',
      redirect: false
    }));

    // Explicitly fallback to routing index.html for root domain path '/'
    app.get('/', (req, res) => {
      res.sendFile(path.join(clientPath, 'index.html'));
    });

    // Catch-all wildcard routing handler to securely deliver index.html for react-router SPA clients
    app.get('*', (req, res) => {
      res.sendFile(path.join(clientPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Core node listening at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('[Server Error] Startup bootstrap failure occurred:', error);
  process.exit(1);
});
