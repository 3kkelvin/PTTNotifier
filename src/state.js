import fs from 'fs';
import { config } from './config.js';

let notifiedIds = new Set();

export function loadState() {
  try {
    if (fs.existsSync(config.statePath)) {
      const data = fs.readFileSync(config.statePath, 'utf8');
      notifiedIds = new Set(JSON.parse(data));
    }
  } catch (error) {
    console.error('讀取狀態檔失敗:', error);
  }
}

export function saveState() {
  try {
    fs.writeFileSync(config.statePath, JSON.stringify([...notifiedIds], null, 2));
  } catch (error) {
    console.error('儲存狀態檔失敗:', error);
  }
}

export function isNotified(id) {
  return notifiedIds.has(id);
}

export function markAsNotified(id) {
  notifiedIds.add(id);
  // 保持 Set 不要太大，可以考慮限制大小
  if (notifiedIds.size > 1000) {
    const arr = [...notifiedIds];
    notifiedIds = new Set(arr.slice(-500));
  }
  saveState();
}
