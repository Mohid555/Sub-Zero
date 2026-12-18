export function generateNextId(prefix, existingItems = [], startNumber = 1001) {
  let maxNum = startNumber - 1;
  const pattern = new RegExp(`^${prefix}-(\\d+)$`);
  for (const item of existingItems) {
    if (!item || !item.id) continue;
    const match = String(item.id).match(pattern);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  return `${prefix}-${maxNum + 1}`;
}
