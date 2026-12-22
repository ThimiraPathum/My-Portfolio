import { getBlogs } from '../api';
import { useRemote } from './useRemote';

/** The blog link stays in place while posts load; it goes only when there is nothing to read. */
export function usePublishedBlogs() {
  const { data } = useRemote('blogs', getBlogs);
  return data === undefined || data.some(post => post.status === 'published' && !post.coming_soon);
}
