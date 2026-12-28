import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const npx = isWin ? 'npx.cmd' : 'npx';

const server = spawn('node', ['server/index.js'], {
  stdio: 'inherit',
  env: { ...process.env, PORT: '3001', NODE_ENV: 'development' },
});

const client = spawn(npx, ['vite', '--port', '5173'], {
  stdio: 'inherit',
  shell: isWin,
  env: { ...process.env },
});

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
