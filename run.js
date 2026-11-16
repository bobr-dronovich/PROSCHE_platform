// Однокликовый запуск проекта «ПРОЩЕ»
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('====================================================');
console.log('🚀 Запуск платформы «ПРОЩЕ»...');
console.log('🌐 Сайт и REST API будут открыты на http://localhost:3000');
console.log('====================================================');

// Запуск сервера Express (раздаёт и API, и интерфейс на свободном порту 3000)
const server = spawn('node', ['src/server.js'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, PORT: '3000' },
});

server.on('error', (err) => {
  console.error('Ошибка запуска сервера:', err);
});

// Автоматическое открытие сайта в браузере через 1.5 сек
setTimeout(() => {
  const url = 'http://localhost:3000';
  const openCmd =
    process.platform === 'darwin'
      ? 'open'
      : process.platform === 'win32'
      ? 'start'
      : 'xdg-open';

  spawn(openCmd, [url], { shell: true });
}, 1500);

// Корректное завершение при Ctrl+C
process.on('SIGINT', () => {
  server.kill('SIGINT');
  process.exit(0);
});
