import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Version check endpoint
app.get('/version.json', (req, res) => {
  res.sendFile(path.join(__dirname, 'version.json'));
});

// Safety redirect for /shop or /shop/index.html to root
app.get(['/shop', '/shop/', '/shop/index.html'], (req, res) => {
  res.redirect(302, '/');
});

// Alias static asset requests with /shop/ prefix to the root directory
app.use((req, res, next) => {
  if (req.path.startsWith('/shop/')) {
    const stripped = req.path.replace(/^\/shop/, '');
    const ext = path.extname(stripped).toLowerCase();
    if (ext && ext !== '.html') {
      return res.sendFile(path.join(__dirname, stripped), (err) => {
        if (err) next();
      });
    }
  }
  next();
});

// Root redirect
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Favicon handler
app.get('/favicon.ico', (req, res) => {
  res.type('image/svg+xml');
  res.sendFile(path.join(__dirname, 'icons', 'icon.svg'));
});

// Serve static files from root
app.use(express.static(__dirname));

// Return 404 for missing static assets (js, css, json, svg, png, etc.)
// instead of returning index.html which causes "Uncaught SyntaxError: Unexpected token '<'"
app.use((req, res, next) => {
  const ext = path.extname(req.path).toLowerCase();
  if (ext && ext !== '.html') {
    return res.status(404).send('Not found');
  }
  next();
});

// Fallback for sub-paths (Express 5: bare '*' wildcard is no longer valid)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`EzBookNow server running on http://0.0.0.0:${PORT}`);
});
