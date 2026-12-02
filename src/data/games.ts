/**
 * 遊戲化新作：手動策展（教學軌「遊戲化新作」區塊）。
 *
 * 這些是跨單元的遊戲，不在 edtech-portfolio 的單元清單裡，所以不會被 lib/units.ts 自動抓到。
 * 要新增：在陣列加一筆，path 填 edtech-portfolio 底下的相對路徑。
 */
export interface GameEntry {
  title: string;
  /** edtech-portfolio 底下的相對路徑，例如 'board/ocean.html' */
  path: string;
  /** 一句話：學生在玩什麼、練到什麼 */
  blurb: string;
  /** 卡片左側圖示（沿用作品集的 emoji 封面風格） */
  cover: string;
  /** 卡片主色 */
  color: string;
  /** 小標籤 */
  tag: string;
  /** 英文版（/en/）用 */
  en: { title: string; blurb: string; tag: string };
}

export const games: GameEntry[] = [
  {
    title: '學習樂園島',
    path: '',
    blurb: '學生的總入口：一座插畫小島，各單元是島上的地點，點過去就能玩；舊電腦也跑得順。',
    cover: '🏝️',
    color: '#0f766e',
    tag: '入口',
    en: {
      title: 'Learning Island',
      blurb: 'The student front door: an illustrated island where every unit is a place to tap and play. Runs smoothly even on old computers.',
      tag: 'Start',
    },
  },
  {
    title: '資訊大富翁：森林大冒險',
    path: 'board/',
    blurb: '擲骰走格子答題，練資安、護眼、密碼、個資和硬體常識；過關可列印證書。',
    cover: '🌲',
    color: '#15803d',
    tag: '跨年級',
    en: {
      title: 'Info Board Game: Forest Adventure',
      blurb: 'Roll the dice, move around the board and answer questions on online safety, eye care, passwords, privacy and hardware. Print a certificate when you finish.',
      tag: 'All grades',
    },
  },
  {
    title: '資訊大富翁：海洋大探索',
    path: 'board/ocean.html',
    blurb: '同一套大富翁玩法，主題換成檔案管理：存放位置、資料夾、資源回收桶、檔名與備份。',
    cover: '🌊',
    color: '#0369a1',
    tag: '跨年級',
    en: {
      title: 'Info Board Game: Ocean Quest',
      blurb: 'The same board game, themed on file management: where files live, folders, the recycle bin, file names and backups.',
      tag: 'All grades',
    },
  },
];
