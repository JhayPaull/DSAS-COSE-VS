const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject'
};

// Friendly route aliases (matching both /dashboard/ and /pages/dashboard/)
const ROUTE_ALIASES = {
  '/': 'index.html',
  '/auth/login': 'auth/login/index.html',
  '/auth/login/': 'auth/login/index.html',
  '/auth/register': 'auth/register/index.html',
  '/auth/register/': 'auth/register/index.html',
  '/dashboard': 'pages/dashboard/index.html',
  '/dashboard/': 'pages/dashboard/index.html',
  '/admin': 'pages/dashboard/index.html',
  '/admin/': 'pages/dashboard/index.html',
  '/pages/admin': 'pages/dashboard/index.html',
  '/pages/admin/': 'pages/dashboard/index.html',
  '/analytics': 'pages/analytics/index.html',
  '/analytics/': 'pages/analytics/index.html',
  '/profile': 'pages/profile/index.html',
  '/profile/': 'pages/profile/index.html',
  '/voting': 'pages/voting/index.html',
  '/voting/': 'pages/voting/index.html',
  '/notifications': 'pages/notifications/index.html',
  '/notifications/': 'pages/notifications/index.html'
};

function resolveFilePath(urlPath) {
  const cleanUrl = decodeURIComponent(urlPath.split('?')[0]);

  if (ROUTE_ALIASES[cleanUrl]) {
    return path.join(ROOT, ROUTE_ALIASES[cleanUrl]);
  }

  let candidate = path.normalize(path.join(ROOT, cleanUrl));
  if (!candidate.startsWith(ROOT)) {
    return null;
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    candidate = path.join(candidate, 'index.html');
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }

  // Fallback to index.html
  return path.join(ROOT, 'index.html');
}

const server = http.createServer((req, res) => {
  const filePath = resolveFilePath(req.url || '/');
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    // Automatically inject Blue Theme override and AssistiveTouch floating role menu into full HTML pages
    if (ext === '.html' && !filePath.includes(`${path.sep}components${path.sep}`) && !filePath.endsWith('student-content.html')) {
      let html = content.toString('utf8');
      if (!html.includes('blue-theme-override.css') && html.includes('</head>')) {
        html = html.replace('</head>', '<link rel="stylesheet" href="/css/blue-theme-override.css">\n</head>');
      }
      if (html.includes('featured-carousel') && !html.includes('unified-hero-slider.js') && html.includes('</body>')) {
        html = html.replace('</body>', '<script src="/js/unified-hero-slider.js"></script>\n</body>');
      }
      if (!html.includes('assistive-touch.js') && html.includes('</body>')) {
        html = html.replace('</body>', '<script src="/js/assistive-touch.js"></script>\n</body>');
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(html);
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Frontend design server running at http://localhost:${PORT}`);
  console.log('No login or password required. Press Ctrl+C to stop.');
});
