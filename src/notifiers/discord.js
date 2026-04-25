import axios from 'axios';
import { BaseNotifier } from './base.js';
import { config } from '../config.js';

export class DiscordNotifier extends BaseNotifier {
  constructor() {
    super('discord');
  }

  async notify(post) {
    if (!config.discordWebhook) {
      console.warn('[Discord] 未設定 Webhook URL，跳過通知');
      return;
    }

    try {
      await axios.post(config.discordWebhook, {
        embeds: [{
          title: post.title,
          url: post.link,
          description: `作者: ${post.author}\n板塊: ${post.board}`,
          timestamp: post.published,
          color: 3447003 // 藍色
        }]
      });
      console.log(`[Discord] 已發送通知: ${post.title}`);
    } catch (error) {
      console.error('[Discord] 發送失敗:', error.message);
    }
  }
}
