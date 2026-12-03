/**
 * 教材使用統計（build 時抓）。
 *
 * 來源：edtech-analytics worker 的 /public-summary —— 總數＋校名清單
 * （2026-12-02 新增；12-03 起公開校名，排除縣市教育網路中心；schools 是全部學校數，
 * schoolNames 只列裝置數超過門檻的，所以兩者不相等）。
 * 失敗時回落到 src/data/usage-snapshot.json（12-03 抓的快照），build 不中斷。
 *
 * 更新頻率＝網站重建頻率（push 或每週 cron）。
 */
import snapshot from '../data/usage-snapshot.json';

const SRC = 'https://edtech-analytics.edtech-analytics.workers.dev/public-summary';

export interface UsageStats {
  schools: number;
  /** 只列不重複裝置超過 schoolNamesMinDevices 的學校（門檻在 worker 的 PUBLIC_SCHOOL_MIN_DEVICES） */
  schoolNames: string[];
  schoolNamesMinDevices: number;
  devices: number;
  pageviews: number;
  from: string;
  to: string;
  source: 'live' | 'fallback';
}

const FALLBACK: UsageStats = {
  schools: snapshot.schools,
  schoolNames: snapshot.schoolNames,
  schoolNamesMinDevices: snapshot.schoolNamesMinDevices,
  devices: snapshot.devices,
  pageviews: snapshot.pageviews,
  from: snapshot.from,
  to: snapshot.to,
  source: 'fallback',
};

let cache: Promise<UsageStats> | null = null;

/** 同一次 build 只打一次（首頁和教學頁都會用到） */
export function fetchUsageStats(): Promise<UsageStats> {
  cache ??= load();
  return cache;
}

async function load(): Promise<UsageStats> {
  try {
    const res = await fetch(SRC, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const d = await res.json();
    const ok = [d.schools, d.devices, d.pageviews].every((n) => Number.isFinite(n) && n > 0);
    const names: unknown = d.schoolNames;
    const namesOk = Array.isArray(names) && names.every((n) => typeof n === 'string');
    if (!ok || typeof d.from !== 'string' || !namesOk) throw new Error('回應格式不對');
    // 防呆：數字比備用值還小，多半是資料庫出事，寧可顯示舊數字
    if (d.schools < FALLBACK.schools / 2) throw new Error(`學校數 ${d.schools} 異常偏低`);
    console.log(`[stats] 學校 ${d.schools}、裝置 ${d.devices}、瀏覽 ${d.pageviews}（${d.from}～${d.to}）`);
    const minDevices = Number.isFinite(d.schoolNamesMinDevices) ? d.schoolNamesMinDevices : 0;
    return { schools: d.schools, schoolNames: names as string[], schoolNamesMinDevices: minDevices, devices: d.devices, pageviews: d.pageviews, from: d.from, to: d.to, source: 'live' };
  } catch (err) {
    console.warn(`[stats] 讀取失敗，改用備用數字：${err instanceof Error ? err.message : String(err)}`);
    return FALLBACK;
  }
}

const fmt = (n: number) => n.toLocaleString('en-US');

/** 給頁面用：三個數字卡（英文版不放量詞） */
export function statCards(s: UsageStats, lang: 'zh' | 'en' = 'zh') {
  const en = lang === 'en';
  return [
    { num: s.schools, value: fmt(s.schools), unit: en ? '' : '所', label: en ? 'Schools' : '學校', icon: 'building-library' as const },
    { num: s.devices, value: fmt(s.devices), unit: en ? '' : '台', label: en ? 'Unique devices' : '不重複裝置', icon: 'computer-desktop' as const },
    { num: s.pageviews, value: fmt(s.pageviews), unit: en ? '' : '次', label: en ? 'Page views' : '瀏覽', icon: 'eye' as const },
  ];
}

// 縣市排序：北到南、再離島（「臺」「台」都收）
const COUNTIES = [
  '基隆市', '臺北市', '新北市', '桃園市', '新竹市', '新竹縣', '苗栗縣', '臺中市', '彰化縣', '南投縣',
  '雲林縣', '嘉義市', '嘉義縣', '臺南市', '高雄市', '屏東縣', '宜蘭縣', '花蓮縣', '臺東縣',
  '澎湖縣', '金門縣', '連江縣',
];
const OTHER = '大專校院與其他';

/** 校名依縣市分組；認不出縣市的（多半是國立、大專）放最後一組。組內維持原順序 */
export function groupSchools(names: string[]) {
  const groups = new Map<string, string[]>();
  for (const name of names) {
    const norm = name.replace(/^福建省/, '').replace(/^台/, '臺');
    let county = COUNTIES.find((c) => norm.startsWith(c));
    // 國立嘉義大學附設實驗國小這類：名稱開頭是「國立」＋縣市
    if (!county && /國民(小學|中學)|高級中學/.test(norm)) {
      county = COUNTIES.find((c) => norm.includes(c.slice(0, 2)));
    }
    const key = county ?? OTHER;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(name);
  }
  return [...COUNTIES, OTHER]
    .filter((c) => groups.has(c))
    .map((c) => ({ county: c, names: groups.get(c)! }));
}

/** 「2026-11-18 ～ 12-02」 */
export const periodText = (s: UsageStats) => `${s.from} ～ ${s.to.slice(5)}`;
