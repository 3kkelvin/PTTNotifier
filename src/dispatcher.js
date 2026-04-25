import { DateTime } from 'luxon';
import { config } from './config.js';
import { DesktopNotifier } from './notifiers/desktop.js';
import { DiscordNotifier } from './notifiers/discord.js';

const notifiers = {
  desktop: new DesktopNotifier(),
  discord: new DiscordNotifier(),
};

/**
 * 根據目前時間判斷應該使用哪些通知器
 * @returns {BaseNotifier[]}
 */
function getActiveNotifiers() {
  if (!config.rules || config.rules.length === 0) {
    return [notifiers.desktop];
  }

  const now = DateTime.now().setZone('Asia/Taipei');
  const currentTimeStr = now.toFormat('HH:mm');

  const rule = config.rules.find(r => {
    if (r.start <= r.end) {
      return currentTimeStr >= r.start && currentTimeStr <= r.end;
    } else {
      // 跨夜處理，如 23:00 到 09:00
      return currentTimeStr >= r.start || currentTimeStr <= r.end;
    }
  });

  if (rule && rule.types) {
    return rule.types.map(type => notifiers[type]).filter(Boolean);
  }

  return [notifiers.desktop];
}

/**
 * 分派通知給符合規則的通知器
 * @param {Object} post 
 */
export async function dispatchNotification(post) {
  const activeNotifiers = getActiveNotifiers();
  
  if (activeNotifiers.length === 0) {
    console.log(`[Dispatcher] 目前時段無可用通知器，跳過: ${post.title}`);
    return;
  }

  for (const notifier of activeNotifiers) {
    await notifier.notify(post);
  }
}
