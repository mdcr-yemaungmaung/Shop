import http from 'http';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOCKUP_DIR = path.resolve(__dirname, '..');
const SERVE_SCRIPT = path.join(MOCKUP_DIR, 'serve.js');

const PORT = 8080;
const TARGET_URL = `http://localhost:${PORT}/reset-password`;

function isServerRunning(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}/reset-password`, (res) => {
      resolve(true);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(800, () => {
      req.destroy();
      resolve(false);
    });
  });
}

function openBrowser(url) {
  if (process.platform === 'win32') {
    spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' });
  } else if (process.platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' });
  } else {
    spawn('xdg-open', [url], { detached: true, stdio: 'ignore' });
  }
}

async function main() {
  console.log('======================================================');
  console.log('⚡ EzBookNow Shop Password Reset (S-02-A) 1-Click Launcher');
  console.log('======================================================\n');

  const running = await isServerRunning(PORT);
  if (running) {
    console.log(`[OK] Server is already running on port ${PORT}.`);
    console.log(`[*] Opening Password Reset Screen in default browser...`);
    console.log(`👉 ${TARGET_URL}\n`);
    openBrowser(TARGET_URL);
  } else {
    console.log(`[*] Starting EzBookNow server on port ${PORT}...`);
    console.log(`[*] Opening Password Reset Screen in default browser...`);
    console.log(`👉 ${TARGET_URL}\n`);

    setTimeout(() => {
      openBrowser(TARGET_URL);
    }, 1000);

    const child = spawn(process.execPath, [SERVE_SCRIPT], {
      stdio: 'inherit',
      cwd: MOCKUP_DIR
    });

    child.on('exit', (code) => {
      process.exit(code || 0);
    });
  }
}

main().catch(console.error);
