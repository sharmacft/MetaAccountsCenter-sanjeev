export function cn(...values) {
  return values.flatMap((value) => {
    if (!value) return []
    if (typeof value === 'string') return [value]
    if (Array.isArray(value)) return value
    return Object.entries(value)
      .filter(([, active]) => Boolean(active))
      .map(([name]) => name)
  }).join(' ')
}
