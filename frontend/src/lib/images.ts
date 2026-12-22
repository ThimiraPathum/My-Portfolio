import { getSafeUrl } from '../api';

/** Asks the photo services used by older posts for a size that fits the space. */
export function thumbnail(url: string, width: number): string {
  const photo = /^https:\/\/picsum\.photos\/seed\/([^/]+)\/(\d+)\/(\d+)$/.exec(url);
  if (photo) return `https://picsum.photos/seed/${photo[1]}/${width}/${Math.round(width * Number(photo[3]) / Number(photo[2]))}`;
  if (url.startsWith('https://images.unsplash.com/')) return url.replace(/([?&]w=)\d+/, `$1${width}`);
  return getSafeUrl(url);
}
