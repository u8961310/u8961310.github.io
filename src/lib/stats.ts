/**
 * 教材使用統計（build 時抓）。
 *
 * 來源：edtech-analytics worker 的 /public-summary —— 只有四個總數，
 * 不含學校名單等明細（2026-12-02 新增）。
 * 失敗時回落到下面的 FALLBACK（2026-12-02 報表截圖當下的數字），build 不中斷。
 *
 * 更新頻率＝網站重建頻率（push 或每週 cron）。
 */
const SRC = 'https://edtech-analytics.edtech-analytics.workers.dev/public-summary';

export interface UsageStats {
  schools: number;
  devices: number;
  pageviews: number;
  from: string;
  to: string;
  source: 'live' | 'fallback';
}

const FALLBACK: UsageStats = {
  schools: 82,
  devices: 1844,
  pageviews: 8860,
  from: '2026-11-18',
  to: '2026-12-02',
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
    if (!ok || typeof d.from !== 'string') throw new Error('回應格式不對');
    // 防呆：數字比備用值還小，多半是資料庫出事，寧可顯示舊數字
    if (d.schools < FALLBACK.schools / 2) throw new Error(`學校數 ${d.schools} 異常偏低`);
    console.log(`[stats] 學校 ${d.schools}、裝置 ${d.devices}、瀏覽 ${d.pageviews}（${d.from}～${d.to}）`);
    return { schools: d.schools, devices: d.devices, pageviews: d.pageviews, from: d.from, to: d.to, source: 'live' };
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

/** 「2026-11-18 ～ 12-02」 */
export const periodText = (s: UsageStats) => `${s.from} ～ ${s.to.slice(5)}`;
