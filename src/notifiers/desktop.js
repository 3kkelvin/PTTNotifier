import notifier from 'node-notifier';
import open from 'open';
import { BaseNotifier } from './base.js';

export class DesktopNotifier extends BaseNotifier {
  constructor() {
    super('desktop');
  }

  async notify(post) {
    notifier.notify(
      {
        title: `PTT [${post.board}] 新貼文`,
        message: post.title,
        wait: true, // 等待互動以觸發點擊事件
        sound: true,
      },
      (err, response, metadata) => {
        // response 在 Windows 上可能是 'click', 'timeout' 等
        if (response === 'click' || (metadata && metadata.activationType === 'clicked')) {
          console.log(`[Desktop] 使用者點擊了通知，正在開啟: ${post.link}`);
          open(post.link);
        }
      }
    );
    console.log(`[Desktop] 已發送通知: ${post.title}`);
  }
}
