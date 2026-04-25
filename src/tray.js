import SysTray from 'systray2';
import fs from 'fs';
import path from 'path';
import { openLogWindow, editConfig } from './logger.js';
import { startService, stopService } from './index.js';
import { loadConfig } from './config.js';

let systray = null;

export function initTray() {
  // 優先尋找 .ico，因為 Windows 對 ICO 的支援最完美
  let iconPath = path.resolve(process.cwd(), 'icon.ico');
  if (!fs.existsSync(iconPath)) {
    iconPath = path.resolve(process.cwd(), 'icon.png');
  }

  if (!fs.existsSync(iconPath)) {
    console.error('錯誤: 找不到圖示檔案 (icon.ico 或 icon.png)');
    return;
  }

  // 定義動作對照表，避免 JSON 序列化遺失函式
  const actions = {
    openLogs: () => openLogWindow(),
    editEnv: () => editConfig(),
    restart: () => {
      stopService();
      loadConfig();
      startService();
      console.log('服務已重新啟動');
    },
    exit: () => {
      console.log('正在結束程式...');
      stopService();
      process.exit(0);
    }
  };

  // 直接傳送路徑，讓 systray2 內部處理 Base64 轉換
  const menu = {
    icon: iconPath,
    title: 'PTT Notifier',
    tooltip: 'PTT Notifier 正在執行中',
    items: [
      { id: 'openLogs', title: '顯示 Log 視窗', tooltip: '開啟小黑窗檢視即時日誌', enabled: true },
      { id: 'editEnv', title: '編輯 設定 (.env)', tooltip: '開啟記事本編輯關鍵字與頻率', enabled: true },
      { id: 'restart', title: '重新啟動服務', tooltip: '手動重載並啟動監控', enabled: true },
      { id: 'exit', title: '退出程式', tooltip: '完全關閉 PTT Notifier', enabled: true }
    ]
  };

  const SysTrayClass = SysTray.default || SysTray;
  systray = new SysTrayClass({
    menu,
    debug: false
  });

  systray.ready().then(() => {
    console.log('系統托盤初始化完成');

    systray.onClick((event) => {
      // 使用自定義的 id 來執行動作
      const actionFunc = actions[event.item.id];
      if (actionFunc) {
        actionFunc();
      }
    });

    systray.onExit((err) => {
      console.log('托盤進程已結束', err || '');
    });
  }).catch(err => {
    console.error('系統托盤啟動失敗:', err);
  });
}
