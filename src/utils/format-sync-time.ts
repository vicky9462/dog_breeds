export function formatLastSynced(lastSyncedAt: number | null): string {
  if (!lastSyncedAt) {
    return 'Not synced yet';
  }

  const diffMs = Date.now() - lastSyncedAt;
  const minutes = Math.floor(diffMs / 60_000);

  if (minutes < 1) {
    return 'Last synced just now';
  }
  if (minutes < 60) {
    return `Last synced ${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `Last synced ${hours} hour${hours === 1 ? '' : 's'} ago`;
  }

  const days = Math.floor(hours / 24);
  return `Last synced ${days} day${days === 1 ? '' : 's'} ago`;
}