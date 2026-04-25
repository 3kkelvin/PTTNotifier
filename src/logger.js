import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';

const LOG_FILE = path.join(process.cwd(), 'app.log');

export function initLogger() {
  // 每次啟動時清空舊的 log 或保留最後幾行（這裡選擇清空以保持乾淨）
  fs.writeFileSync(LOG_FILE, `--- Log started at ${new Date().toLocaleString()} ---\n`);

  const originalLog = console.log;
  const originalError = console.error;

  console.log = (...args) => {
    const message = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : arg).join(' ');
    const formatted = `[${new Date().toLocaleTimeString()}] ${message}\n`;
    fs.appendFileSync(LOG_FILE, formatted);
    originalLog(...args);
  };

  console.error = (...args) => {
    const message = args.map(arg => {
      if (arg instanceof Error) return arg.stack || arg.message;
      return typeof arg === 'object' ? JSON.stringify(arg) : arg;
    }).join(' ');
    const formatted = `[${new Date().toLocaleTimeString()}] [ERROR] ${message}\n`;
    fs.appendFileSync(LOG_FILE, formatted);
    originalError(...args);
  };
}

export function openLogWindow() {
  // 加入 -Encoding UTF8 解決亂碼問題
  const command = `start powershell -NoExit -Command "$Host.UI.RawUI.WindowTitle = 'PTT Notifier Logs'; Get-Content -Path '${LOG_FILE}' -Wait -Tail 20 -Encoding UTF8"`;
  exec(command, (err) => {
    if (err) console.error('無法開啟 Log 視窗:', err);
  });
}

export function editConfig() {
  // 開啟 .env 檔案進行編輯
  const envPath = path.join(process.cwd(), '.env');
  exec(`start notepad "${envPath}"`);
}
