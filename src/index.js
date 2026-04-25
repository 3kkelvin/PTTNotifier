import cron from 'node-cron';
import { config, validateConfig } from './config.js';
import { loadState, isNotified, markAsNotified } from './state.js';
import { fetchNewPosts } from './fetcher.js';
import { dispatchNotification } from './dispatcher.js';

async function checkBoards() {
  console.log(`[${new Date().toLocaleString()}] 正在檢查新貼文...`);
  
  for (const [board, keywords] of Object.entries(config.boards)) {
    const posts = await fetchNewPosts(board, keywords);
    
    for (const post of posts) {
      if (!isNotified(post.id)) {
        console.log(`發現符合條件的新貼文: [${post.board}] ${post.title}`);
        await dispatchNotification(post);
        markAsNotified(post.id);
      }
    }
  }
}

let cronJob = null;

export async function startService() {
  console.log('正在啟動監控服務...');
  validateConfig();
  loadState();

  // 啟動時先執行一次
  await checkBoards();

  // 設定 Cron 排程
  if (cronJob) cronJob.stop();
  
  console.log(`排程已設定: ${config.pollInterval}`);
  cronJob = cron.schedule(config.pollInterval, () => {
    checkBoards().catch(err => console.error('檢查看板時發生錯誤:', err));
  });
}

export function stopService() {
  if (cronJob) {
    cronJob.stop();
    cronJob = null;
    console.log('監控服務已停止');
  }
}
