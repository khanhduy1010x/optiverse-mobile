export function formatElapsedTime(seconds: number, isShort = false): string {
  const days = Math.floor(seconds / (24 * 3600));
  seconds %= 24 * 3600;

  const hours = Math.floor(seconds / 3600);
  seconds %= 3600;

  const minutes = Math.floor(seconds / 60);
  seconds = Math.floor(seconds % 60);

  if (days) return isShort ? `${days}d` : `${days} day${days > 1 ? 's' : ''}`;

  if (hours) return isShort ? `${hours}h` : `${hours} hour${hours > 1 ? 's' : ''}`;

  if (minutes) return isShort ? `${minutes}m` :`${minutes} minute${minutes > 1 ? 's' : ''}`;

  return isShort ? `${seconds}s`:`${seconds} second${seconds !== 1 ? 's' : ''}`;
}