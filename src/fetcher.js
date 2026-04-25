import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser();

/**
 * 抓取指定板塊的貼文並過濾關鍵字
 * @param {string} board 板塊名稱
 * @param {string[]} keywords 關鍵字清單
 * @returns {Promise<Array>} 符合條件的貼文
 */
export async function fetchNewPosts(board, keywords) {
  try {
    const url = `https://www.ptt.cc/atom/${board}.xml`;
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const jsonObj = parser.parse(response.data);
    const entries = jsonObj.feed.entry;

    if (!entries) return [];

    // 確保是陣列 (單一 entry 時可能是物件)
    const entryList = Array.isArray(entries) ? entries : [entries];

    return entryList.filter(entry => {
      const title = entry.title;
      return keywords.some(kw => title.includes(kw));
    }).map(entry => ({
      id: entry.id,
      title: entry.title,
      author: entry.author.name,
      link: entry.link['@_href'] || entry.link.href || entry.id, // Atom XML format varies slightly
      published: entry.published,
      board: board
    }));

  } catch (error) {
    console.error(`[${board}] 抓取失敗:`, error.message);
    return [];
  }
}
