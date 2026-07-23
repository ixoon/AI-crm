export function slugifyCompanyName(name: string): string {
  return normalizeBookingSlug(name) || "company";
}

/** Public booking path segment: lowercase letters, numbers, hyphens. */
export function normalizeBookingSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function isValidBookingSlug(slug: string): boolean {
  if (slug.length < 3 || slug.length > 48) {
    return false;
  }
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}
