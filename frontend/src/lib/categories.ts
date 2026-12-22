const labels: Record<string, string> = { web: 'Web', iot: 'IoT', design: 'System design', ai: 'AI', ml: 'Machine learning' };

/** Categories are typed freely in the admin, so "research" and "Web Development" both need to read well. */
export function categoryLabel(category: string): string {
  const name = category.trim();
  return labels[name] ?? name.charAt(0).toUpperCase() + name.slice(1);
}

/** Forgives a stray full stop left in the admin's comma-separated list. */
export const techName = (tech: string) => tech.trim().replace(/\.+$/, '');
