/**
 * Partition a flat array into fixed-column rows for window-virtualized responsive grids.
 */
export function groupIntoVirtualRows<T>(items: T[], columns: number): T[][] {
  const safeCols = Math.max(1, Math.floor(columns));
  if (items.length === 0) return [];
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += safeCols) {
    rows.push(items.slice(i, i + safeCols));
  }
  return rows;
}
