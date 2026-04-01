import type { StatusString } from "./types";

export function getCurrentDateString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getCurrentTimeString() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const STATUS_META: Record<StatusString, {
  color: string;
  bg: string;
  border: string;
  glow: string;
  label: string;
}> = {
  '出社':  { color: '#00e5ff', bg: 'rgba(0, 229, 255, 0.10)', border: 'rgba(0, 229, 255, 0.30)', glow: '0 0 8px rgba(0,229,255,0.5), 0 0 24px rgba(0,229,255,0.2)', label: 'Office' },
  '在宅':  { color: '#00e676', bg: 'rgba(0, 230, 118, 0.10)', border: 'rgba(0, 230, 118, 0.30)', glow: '0 0 8px rgba(0,230,118,0.5), 0 0 24px rgba(0,230,118,0.2)', label: 'WFH' },
  '出張':  { color: '#b040e0', bg: 'rgba(176, 64, 224, 0.10)', border: 'rgba(176, 64, 224, 0.30)', glow: '0 0 8px rgba(176,64,224,0.5), 0 0 24px rgba(176,64,224,0.2)', label: 'Trip' },
  '年休':  { color: '#ffb300', bg: 'rgba(255, 179, 0, 0.10)',  border: 'rgba(255, 179, 0, 0.30)',  glow: '0 0 8px rgba(255,179,0,0.5), 0 0 24px rgba(255,179,0,0.2)',  label: 'Leave' },
  '退社':  { color: '#555568', bg: 'rgba(85, 85, 104, 0.10)',  border: 'rgba(85, 85, 104, 0.20)',  glow: 'none', label: 'Left' },
  '不在':  { color: '#ff4070', bg: 'rgba(255, 64, 112, 0.10)', border: 'rgba(255, 64, 112, 0.30)', glow: '0 0 8px rgba(255,64,112,0.5), 0 0 24px rgba(255,64,112,0.2)', label: 'Away' },
  // 未入力: やさしいサーモンピンク
  '未入力': { color: '#e57373', bg: 'rgba(229, 115, 115, 0.10)', border: 'rgba(229, 115, 115, 0.25)', glow: '0 0 10px rgba(229,115,115,0.4), 0 0 32px rgba(229,115,115,0.15)', label: 'N/A' },
};

/** 当月+前月以外のログを削除する */
export function pruneOldLogs(logs: { date: string }[]): typeof logs {
  const now = new Date();
  const thisY = now.getFullYear();
  const thisM = now.getMonth(); // 0-indexed
  const prevM = thisM === 0 ? 11 : thisM - 1;
  const prevY = thisM === 0 ? thisY - 1 : thisY;

  return logs.filter(log => {
    const [y, m] = log.date.split('-').map(Number);
    return (y === thisY && m - 1 === thisM) || (y === prevY && m - 1 === prevM);
  });
}
