// Скрипт параллельного запуска Backend и Frontend в режиме разработки (Hot Reload)
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('====================================================');
console.log('🛠️ Запуск проекта «ПРОЩЕ» в режиме разработки:');
console.log('   📡 Backend API:   http://localhost:3000/api');
console.log('   ⚡ Frontend Vite: http://localhost:5173');
console.log('====================================================');

// 1. Запуск Backend
const backend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, PORT: '3000' },
});

// 2. Запуск Frontend
const frontend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'frontend'),
  stdio: 'inherit',
  shell: true,
});

// Автооткрытие фронтенда в браузере
setTimeout(() => {
  const url = 'http://localhost:5173';
  const openCmd =
    process.platform === 'darwin'
      ? 'open'
      : process.platform === 'win32'
      ? 'start'
      : 'xdg-open';

  spawn(openCmd, [url], { shell: true });
}, 2000);

process.on('SIGINT', () => {
  backend.kill('SIGINT');
  frontend.kill('SIGINT');
  process.exit(0);
});
