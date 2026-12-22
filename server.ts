import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface FirebaseAppletConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
  storageBucket: string;
  messagingSenderId: string;
  measurementId?: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(
  fs.readFileSync(configPath, 'utf-8')
) as FirebaseAppletConfig;

const UPSTREAM_HOST = firebaseConfig.authDomain.trim().toLowerCase();
if (!/^[a-z0-9.-]+\.(firebaseapp\.com|web\.app)$/.test(UPSTREAM_HOST)) {
  throw new Error(`Invalid Firebase authDomain host: ${UPSTREAM_HOST}`);
}
const UPSTREAM_ORIGIN = `https://${UPSTREAM_HOST}`;

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'host',
  'content-length',
]);

const SKIP_RESPONSE_HEADERS = new Set([
  'connection',
  'keep-alive',
  'transfer-encoding',
  'content-encoding',
  'content-length',
  'strict-transport-security',
]);

const ALLOWED_PROXY_METHODS = new Set(['GET', 'HEAD', 'POST', 'OPTIONS']);

function getConfiguredAppHostname(): string | null {
  const raw = process.env.APP_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).hostname.toLowerCase();
  } catch {
    return null;
  }
}

const configuredAppHost = getConfiguredAppHostname();

function resolveSafeAuthDomain(req: Request): string {
  const forwardedHost = req.headers['x-forwarded-host'];
  const rawHost = Array.isArray(forwardedHost)
    ? forwardedHost[0]
    : forwardedHost ?? req.headers.host ?? '';
  const candidate = String(rawHost).split(',')[0].trim().toLowerCase();
  const hostname = candidate.split(':')[0];

  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d{1,5})?$/.test(candidate)) {
    return UPSTREAM_HOST;
  }

  const isRunApp = hostname.endsWith('.run.app');
  const isVercelApp = hostname.endsWith('.vercel.app');
  const isConfiguredHost = Boolean(configuredAppHost && hostname === configuredAppHost);

  if (isRunApp || isVercelApp || isConfiguredHost) {
    return candidate;
  }
  return UPSTREAM_HOST;
}

function isSafeAuthHelperPath(pathname: string): boolean {
  if (!pathname.startsWith('/__/auth/')) return false;
  if (pathname.includes('..') || pathname.includes('\\') || /[\u0000-\u001f]/.test(pathname)) {
    return false;
  }
  return true;
}

async function handleFirebaseAuthProxy(req: Request, res: Response): Promise<void> {
  if (!ALLOWED_PROXY_METHODS.has(req.method.toUpperCase())) {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let parsedIncoming: URL;
  try {
    parsedIncoming = new URL(req.originalUrl, 'http://localhost');
  } catch {
    res.status(400).send('Invalid request URL');
    return;
  }

  if (!isSafeAuthHelperPath(parsedIncoming.pathname)) {
    res.status(400).send('Invalid auth helper path');
    return;
  }

  const targetUrl = new URL(
    `${parsedIncoming.pathname}${parsedIncoming.search}`,
    UPSTREAM_ORIGIN
  );

  if (
    targetUrl.origin !== UPSTREAM_ORIGIN ||
    !targetUrl.pathname.startsWith('/__/auth/')
  ) {
    res.status(400).send('Invalid upstream target');
    return;
  }

  const forwardHeaders = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    const lowerKey = key.toLowerCase();
    if (HOP_BY_HOP_HEADERS.has(lowerKey) || value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        forwardHeaders.append(lowerKey, item);
      }
    } else {
      forwardHeaders.set(lowerKey, value);
    }
  }
  forwardHeaders.set('accept-encoding', 'identity');

  let body: Uint8Array<ArrayBuffer> | undefined;
  if (req.method === 'POST') {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const merged = Buffer.concat(chunks);
    if (merged.length > 0) {
      body = new Uint8Array(merged.buffer.slice(merged.byteOffset, merged.byteOffset + merged.byteLength)) as Uint8Array<ArrayBuffer>;
    }
  }

  try {
    const upstreamRes = await fetch(targetUrl.toString(), {
      method: req.method,
      headers: forwardHeaders,
      body,
      redirect: 'manual',
    });

    upstreamRes.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (SKIP_RESPONSE_HEADERS.has(lowerKey) || lowerKey === 'set-cookie') {
        return;
      }
      res.setHeader(key, value);
    });

    const getSetCookie = (
      upstreamRes.headers as Headers & { getSetCookie?: () => string[] }
    ).getSetCookie;
    if (typeof getSetCookie === 'function') {
      const cookies = getSetCookie.call(upstreamRes.headers);
      if (cookies.length > 0) {
        res.setHeader('set-cookie', cookies);
      }
    }

    res.status(upstreamRes.status);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const arrayBuffer = await upstreamRes.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[AuthProxy] Error proxying ${targetUrl.pathname}: ${message}`);
    res.status(502).send('Firebase Auth helper proxy error');
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Firebase Auth Option 3: transparent same-origin reverse proxy for /__/auth/*
  app.use('/__/auth', (req: Request, res: Response) => {
    void handleFirebaseAuthProxy(req, res);
  });

  // Serve public Firebase web config for auth helpers that request /__/firebase/init.json
  app.get('/__/firebase/init.json', (req: Request, res: Response) => {
    const authDomain = resolveSafeAuthDomain(req);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      apiKey: firebaseConfig.apiKey,
      authDomain,
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      messagingSenderId: firebaseConfig.messagingSenderId,
      appId: firebaseConfig.appId,
      measurementId: firebaseConfig.measurementId ?? '',
    });
  });

  // Lightweight diagnostic endpoint (non-sensitive public metadata only)
  app.get('/api/auth-proxy-status', (req: Request, res: Response) => {
    const resolvedDomain = resolveSafeAuthDomain(req);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      proxyEnabled: true,
      upstreamHost: UPSTREAM_HOST,
      resolvedAuthDomain: resolvedDomain,
      expectedRedirectUri: `https://${resolvedDomain}/__/auth/handler`,
    });
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.info(
      `[Server] Listening on http://0.0.0.0:${port} (mode=${isProduction ? 'production' : 'development'}, authProxyUpstream=${UPSTREAM_HOST})`
    );
  });
}

void startServer();
