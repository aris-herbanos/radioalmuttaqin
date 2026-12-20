// Realtime events, initial history and the sender's confirmation may arrive in any order.
export function mergeMessages<T extends {id: string | number; created_at: string}>(current: T[], incoming: T[]) {
  const unique = new Map([...current, ...incoming].map(row => [String(row.id), row]));
  return [...unique.values()]
    .sort((a,b) => Date.parse(a.created_at) - Date.parse(b.created_at))
    .slice(-50);
}
