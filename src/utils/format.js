export function compactNumber(value) {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1).replace(".", ",")} mil`;
  }

  return String(value);
}

export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
