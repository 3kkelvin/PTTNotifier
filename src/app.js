import chokidar from 'chokidar';
import path from 'path';
import { exec } from 'child_process';
import { initLogger } from './logger.js';
import { initTray } from './tray.js';
import { startService, stopService } from './index.js';
import { loadConfig } from './config.js';

async function hideConsole() {
  // 使用 PowerShell 隱藏目前的控制台視窗
  const psCommand = `
    $definition = '[DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);'
    $type = Add-Type -MemberDefinition $definition -Name Win32ShowWindow -Namespace Win32Functions -PassThru
    $hwnd = (Get-Process -Id ${process.pid}).MainWindowHandle
    if ($hwnd -ne 0) {
      $type::ShowWindow($hwnd, 0)
    }
  `;
  exec(`powershell -Command "${psCommand.replace(/\n/g, '')}"`);
}

async function main() {
  // 1. 初始化日誌系統 (攔截 console.log)
  initLogger();
  console.log('PTT Notifier 啟動中...');

  // 2. 初始化各項服務
  initTray();
  await startService();

  // 3. 監控 .env 檔案變動
  const envPath = path.join(process.cwd(), '.env');
  chokidar.watch(envPath).on('change', async () => {
    console.log('偵測到 .env 變更，正在重新載入設定...');
    stopService();
    loadConfig();
    await startService();
    console.log('設定已成功更新並重啟監控');
  });

  console.log('程式已進入背景運行模式。您可以透過右下角托盤進行操作。');
  
  // 4. 延遲幾秒後隱藏視窗，讓使用者能看到啟動成功的訊息
  setTimeout(hideConsole, 3000);
}

main().catch(err => {
  console.error('主程式發生錯誤:', err);
});
