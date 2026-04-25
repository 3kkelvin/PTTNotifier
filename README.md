# PTT 貼文通知工具 (PTTnotifier) 🚀

一個輕量、高效且支援「背景執行」與「系統托盤」的 PTT 新貼文監控工具。換電腦免設定，點擊即啟動。
支援多板塊監控、關鍵字過濾，並能透過 Windows 桌面通知或 Discord Webhook 即時通知。

## 🌟 特色
- **多板塊監控**：可同時追蹤多個 PTT 板塊。
- **關鍵字過濾**：僅針對感興趣的主題進行通知。
- **解耦通知系統**：支援「桌面通知」與「Discord Webhook」。
- **點擊跳轉**：點擊桌面通知即可直接在瀏覽器開啟文章網頁。
- **偵測不重複**：自動紀錄已通知的文章 ID，避免重複轟炸。
- **系統托盤整合**：右下角常駐圖示，隱藏黑色控制台，低記憶體佔用。
- **背景執行模式**：視窗可隨時關閉，監控不中斷。
- **小黑窗 Log 檢視**：想看 Log 時點開，不看時關閉，完全不影響程式運作。
- **實時設定更新**：修改 `.env` 存檔後自動即時重載關鍵字與頻率，無需重啟程式。
- **開機自動啟動**：支援一鍵設定 Windows 開機啟動，換機器也只需點一下。
- **時間排程規則**：可設定不同時段使用不同的通知方式（例如：白天桌面通知，深夜僅 Discord 通知）。

---

## 🚀 快速上手 (Windows)

### 1. 準備環境
確保安裝了 [Node.js](https://nodejs.org/)。

### 2. 依照 .env.example 建立 .env 檔案
新增一個.env檔案，把.env.example 的內容複製到.env檔案中，按照個人需求修改

### 3. 初始安裝
雙擊執行：
- **`Setup.bat`**：這會自動安裝所有套件，並將程式加入「開機啟動」清單。

### 4. 開始運行
雙擊執行：
- **`Start.bat`**：啟動程式。啟動後黑色視窗會閃現後自動隱藏，請查看右下角系統托盤。

---

## ⚙️ 設定說明 (.env)

本程式支援即時重載，修改以下設定後存檔即可生效：

```env
# 檢查頻率(使用Cron格式) (每 1 分鐘檢查一次: */1 * * * *)
POLL_INTERVAL="*/1 * * * *"

# 監控板塊與關鍵字
BOARDS_CONFIG='{"HardwareSale": ["賣", "徵"], "MacShop": ["販售"]}'

# Discord Webhook (選填)
DISCORD_WEBHOOK_URL="你的_WEBHOOK_網址"

# 通知規則 (指定時段使用哪些通知方式)
NOTIFICATION_RULES='[{"start": "09:00", "end": "23:00", "types": ["desktop", "discord"]}, {"start": "23:00", "end": "09:00", "types": ["discord"]}]'
```

---

## 🛠 技術棧
- **Runtime**: [Node.js](https://nodejs.org/) (ES Modules)
- **核心功能套件**:
  - `systray2`: 跨平台系統托盤介面實現 (Go 核心)。
  - `chokidar`: 高性能檔案監控，負責 `.env` 實時重載。
  - `node-cron`: 基於 Cron 表達式的任務排程器。
  - `dotenv`: 環境變數管理與設定整合。
- **爬蟲與解析**:
  - `axios`: 非同步 HTTP 請求處理。
  - `fast-xml-parser`: 高效解析 PTT Atom Feed 資料流。
- **通知與互動**:
  - `node-notifier`: 跨平台桌面通知推送。
  - `open`: 自動啟動預設瀏覽器開啟網頁內容。
  - `luxon`: 專業級時間日期與時區換算處理。

## 📝 專案結構詳解
```text
PTTnotifier/
├── Setup.bat             # [Windows] 一鍵安裝依賴與設定開機啟動
├── Start.bat             # [Windows] 啟動背景服務 (透過 VBS 靜默啟動)
├── run-hidden.vbs        # [Windows] 背景運行啟動器，確保視窗關閉後服務不中斷
├── icon.ico              # 系統托盤顯示的專屬圖示 (建議使用 32x32)
├── app.log               # 執行過程日誌 (支援 UTF-8 編碼)
├── .env                  # 個人化配置 (關鍵字、間隔、Webhook)
├── src/
│   ├── app.js            # 總控中心：負責服務協調與檔案監控
│   ├── tray.js           # 托盤管理：定義選單互動與圖示載入 (支援路徑模式)
│   ├── logger.js         # 日誌引擎：攔截輸出並透過 PowerShell 即時追蹤 (UTF-8)
│   ├── config.js         # 設定管理：處理 .env 加載、驗證與熱更新邏輯
│   ├── index.js          # 監控核心：封裝 PTT 掃描邏輯與 Cron 排程
│   ├── fetcher.js        # 資料抓取：負責 PTT Feed 請求與 XML 解析
│   ├── dispatcher.js     # 通知派遣：根據規則分發至不同通知管道
│   ├── state.js          # 狀態持久化：管理已通知 ID，確保不重複通知
│   ├── setup-autostart.js # 設定腳本：建立開機自動執行的快捷方式
│   └── notifiers/        # 通知驅動層
│       ├── base.js       # 通知基底類別
│       ├── desktop.js    # Windows 原生桌面通知實作
│       └── discord.js    # Discord Webhook API 整合
├── state.json            # (自動產生) 儲存已通知的文章記錄
└── package.json          # 專案依賴與腳本定義
```

## 💡 小貼士
- **清除殘留圖示**：若因非正常關閉導致右下角出現「幽靈圖示」，只需將滑鼠滑過圖示，系統就會自動將其清除。
- **Log 視窗**：從托盤點選「顯示 Log 視窗」可開啟支援繁體中文 (UTF-8) 的 PowerShell 監看視窗。

## 📄 授權
[ISC License](LICENSE)
