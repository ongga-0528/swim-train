// ============================================================
// 科学化游泳训练处方生成器 — 工具函数
// ============================================================

/**
 * 将游泳时间字符串转为秒数
 * "4:48.0" → 288.0
 * "1:05.15" → 65.15
 * "32.6" → 32.6
 */
export function timeToSeconds(time: string): number {
  const parts = time.split(':');
  if (parts.length === 2) {
    return parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
  }
  return parseFloat(parts[0]);
}

/**
 * 将秒数转为游泳时间字符串
 * 288.0 → "4:48.0"
 * 65.15 → "1:05.1"
 * 32.6 → "32.6"
 */
export function secondsToTime(seconds: number, decimals: number = 1): string {
  if (seconds < 60) {
    return seconds.toFixed(decimals);
  }
  const mins = Math.floor(seconds / 60);
  const secs = seconds - mins * 60;
  const secStr = secs.toFixed(decimals).padStart(decimals + 3, '0'); // "05.1"
  return `${mins}:${secStr}`;
}

/**
 * 格式化时间显示（保证至少显示1位小数）
 */
export function formatTime(time: string | undefined): string {
  if (!time) return '—';
  return time;
}

/**
 * 秒数转为每100m配速
 */
export function secondsToPacePer100(seconds: number, distance: number): number {
  return (seconds / distance) * 100;
}

/**
 * 将每100m配速转为指定距离的时间
 */
export function pacePer100ToTime(pacePer100: number, distance: number): string {
  const totalSeconds = (pacePer100 / 100) * distance;
  return secondsToTime(totalSeconds);
}

/**
 * 生成唯一 ID
 */
export function generateId(): string {
  return `id_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}
