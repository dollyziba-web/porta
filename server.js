const http = require('http');
const fs = require('fs');
const path = require('path');
const { handleApiRequest } = require('./server/api');

const PORT = process.env.PORT || 3005;

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.webmanifest': 'application/manifest+json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf'
};

const ROUTE_ALIASES = {
  '/menu': '/menu.html',
  '/cart': '/cart.html',
  '/checkout': '/checkout.html',
  '/reservation': '/reservation.html',
  '/reserve': '/reservation.html',
  '/track': '/track.html',
  '/tracking': '/track.html',
  '/account': '/account.html',
  '/profile': '/account.html',
  '/auth': '/auth.html',
  '/login': '/auth.html',
  '/register': '/auth.html',
  '/admin': '/admin.html',
  '/offline': '/offline.html'
};

const server = http.createServer((req, res) => {
  let reqUrl = req.url.split('?')[0];

  // Normalize subfolder prefixes if hosted in subpaths
  if (reqUrl.startsWith('/porta/')) reqUrl = reqUrl.replace('/porta', '');
  if (reqUrl.startsWith('/port/')) reqUrl = reqUrl.replace('/port', '');

  // 1. API Route Delegation
  if (reqUrl.startsWith('/api/')) {
    return handleApiRequest(req, res);
  }

  // 2. Default & Clean Route Resolution
  if (reqUrl === '/porta' || reqUrl === '/port' || reqUrl === '/' || reqUrl === '') {
    reqUrl = '/index.html';
  } else if (ROUTE_ALIASES[reqUrl]) {
    reqUrl = ROUTE_ALIASES[reqUrl];
  } else if (!path.extname(reqUrl) && fs.existsSync(path.join(__dirname, reqUrl + '.html'))) {
    reqUrl = reqUrl + '.html';
  }

  const filePath = path.join(__dirname, reqUrl);

  // Security check: ensure path is within directory
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' });
      res.end(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8"><title>404 — Zee Eatery</title>
          <link rel="stylesheet" href="/css/luxury-tokens.css">
          <link rel="stylesheet" href="/css/base.css">
          <style>
            body { background: #100A07; color: #F3EBDD; display: flex; align-items: center; justify-content: center; height: 100vh; text-align: center; font-family: sans-serif; }
            h1 { color: #D6B878; font-size: 3rem; margin-bottom: 0.5rem; font-family: serif; }
            a { color: #C49A45; text-decoration: none; border: 1px solid #C49A45; padding: 0.75rem 1.5rem; border-radius: 4px; display: inline-block; margin-top: 1rem; }
          </style>
        </head>
        <body>
          <div>
            <h1>404 — Page Not Found</h1>
            <p>The page you requested could not be located at Zee Eatery.</p>
            <a href="/">Return to Home</a>
          </div>
        </body>
        </html>
      `);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    // Service Worker and Manifest should not be cached aggressively
    let cacheControl = 'public, max-age=3600';
    if (ext === '.html' || reqUrl === '/sw.js' || reqUrl === '/manifest.json') {
      cacheControl = 'no-cache, must-revalidate';
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl
    });

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  ZEE EATERY — FULL-STACK RESTAURANT WEB APP & PWA`);
  console.log(`  Server live at: http://localhost:${PORT}`);
  console.log(`  API live at:    http://localhost:${PORT}/api/settings`);
  console.log(`  Admin live at:  http://localhost:${PORT}/admin`);
  console.log(`======================================================\n`);
});
