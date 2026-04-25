import dotenv from 'dotenv';
import path from 'path';

export let config = {};

export function loadConfig() {
  // 清除快取的環境變數 (針對此專案的特定變數)
  const keysToClear = ['POLL_INTERVAL', 'BOARDS_CONFIG', 'DISCORD_WEBHOOK_URL', 'NOTIFICATION_RULES'];
  keysToClear.forEach(key => delete process.env[key]);
  
  dotenv.config({ override: true });

  config.pollInterval = process.env.POLL_INTERVAL || '*/5 * * * *';
  config.boards = JSON.parse(process.env.BOARDS_CONFIG || '{}');
  config.discordWebhook = process.env.DISCORD_WEBHOOK_URL || null;
  config.rules = JSON.parse(process.env.NOTIFICATION_RULES || '[]');
  config.statePath = path.join(process.cwd(), 'state.json');
}

export function validateConfig() {
  if (Object.keys(config.boards || {}).length === 0) {
    console.warn('警告: 未設定任何 PTT 板塊關鍵字 (BOARDS_CONFIG)');
  }
}

// 首次加載
loadConfig();
