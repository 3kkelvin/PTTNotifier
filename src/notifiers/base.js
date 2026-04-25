export class BaseNotifier {
  constructor(name) {
    this.name = name;
  }

  /**
   * 發送通知
   * @param {Object} post 貼文內容
   */
  async notify(post) {
    throw new Error('notify() method must be implemented');
  }
}
