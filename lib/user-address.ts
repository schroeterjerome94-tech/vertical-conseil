export function formatUserAddress(street: string, npa: string, city: string) {
  return `${street.trim()}, ${npa.trim()} ${city.trim()}`.replace(/\s+/g, " ").trim();
}

export function parseUserAddress(address: string | null | undefined) {
  const text = String(address ?? "").trim();
  const match = text.match(/^(.*?),\s*(\d{4})\s+(.+)$/);
  if (match) {
    return {
      street: match[1].trim(),
      npa: match[2],
      city: match[3].trim(),
    };
  }
  return { street: text, npa: "", city: "" };
}

export function isSwissNpa(value: string) {
  return /^\d{4}$/.test(value.trim());
}
