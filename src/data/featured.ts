/**
 * 精選專案：手動策展。
 *
 * 為什麼不直接吃 GitHub 的 description —— 27 個 repo 裡有 18 個沒寫描述，
 * 有寫的也未必是現況（例如 edtech-portfolio 上面還寫「6 個遊戲」，實際已 37 個）。
 * 這裡的 blurb 會蓋掉 GitHub description。
 *
 * 要新增精選：在陣列加一筆，repo 填 GitHub 上的 repo 名稱即可；
 * 抓不到該 repo（改名或轉私有）時會自動略過，不會讓 build 失敗。
 * 英文版（/en/dev/）讀 en 欄位（2026-12-02 起）。
 */
export interface FeaturedEntry {
  repo: string;
  /** 顯示用標題，省略則用 repo 名稱 */
  title?: string;
  /** 一句話說明這東西解決什麼問題 */
  blurb: string;
  /** 額外連結（線上 demo、說明頁） */
  liveUrl?: string;
  liveLabel?: string;
  en: { title?: string; blurb: string; liveLabel?: string };
}

export const FEATURED: FeaturedEntry[] = [
  {
    repo: 'edtech-portfolio',
    title: 'K12 資訊教學作品集',
    blurb:
      // {units} 會在 dev view 換成 edtech-portfolio 實際單元數（2026-12-02 起，不再寫死）
      '{units} 個互動教材遊戲，涵蓋滑鼠、鍵盤、打字、資訊安全、檔案管理、像素藝術與運算思維，另有學習樂園島與資訊大富翁。純靜態零依賴，教室電腦打開就能上課。',
    liveUrl: 'https://u8961310.github.io/edtech-portfolio/',
    liveLabel: '線上試玩',
    en: {
      title: 'K-12 Computer Science Lessons',
      blurb:
        '{units} interactive learning games covering the mouse, keyboard, typing, online safety, file management, pixel art and computational thinking, plus Learning Island and the Info Board Game. Pure static, zero dependencies — open a browser in the classroom and teach.',
      liveLabel: 'Play online',
    },
  },
  {
    repo: 'training-bot',
    title: '研習小秘書 LINE bot',
    blurb:
      '研習公告的文字或截圖丟給 LINE，AI 抽出時間、地點、線上連結，確認後寫進 Google 日曆並提醒。Google Apps Script 全免費，附給老師的 12 步架設講義。',
    liveUrl: 'https://u8961310.github.io/training-bot/',
    liveLabel: '架設講義',
    en: {
      title: 'Workshop Assistant LINE Bot',
      blurb:
        'Send a workshop announcement (text or screenshot) to LINE; AI extracts the time, place and meeting link, then adds it to Google Calendar with reminders after you confirm. Free on Google Apps Script, with a 12-step setup guide for teachers.',
      liveLabel: 'Setup guide',
    },
  },
  {
    repo: 'pdf-toolbox',
    title: '離線 PDF 工具箱',
    blurb: '合併 PDF、Word 轉 PDF、PDF 轉 JPG。全程本機處理，檔案不外傳。',
    en: {
      title: 'Offline PDF Toolbox',
      blurb: 'Merge PDFs, convert Word to PDF and PDF to JPG — all processed locally, files never leave your computer.',
    },
  },
  {
    repo: 'gongwen-fetcher',
    title: '公文附件自動下載器',
    blurb:
      '國尊 Cyberhood 公文系統的 Electron 桌面 App，把一份份點開下載的例行工作變成一鍵完成。',
    en: {
      title: 'Official Document Attachment Downloader',
      blurb:
        'An Electron desktop app for the Cyberhood document system that turns opening and downloading attachments one by one into a single click.',
    },
  },
  {
    repo: 'fb-video-archiver',
    title: 'FB 粉專影片批次備份',
    blurb:
      '指定時間區間把粉專影片整批下載到本機。bookmarklet 收清單 + 桌面程式下載，附非技術使用者說明書。',
    en: {
      title: 'Facebook Page Video Archiver',
      blurb:
        'Batch-download a Facebook Page’s videos for a chosen date range: a bookmarklet collects the list and a desktop app downloads it, with a guide for non-technical users.',
    },
  },
  {
    repo: 'book-craw',
    title: '博客來新書爬蟲',
    blurb: '定期抓博客來的最新書單，把要一頁頁翻的新書資訊整理成可直接瀏覽的清單。',
    en: {
      title: 'Bookstore New-Release Crawler',
      blurb: 'Regularly fetches the latest releases from Books.com.tw and turns page-by-page browsing into one readable list.',
    },
  },
];
