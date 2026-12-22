import { useEffect, useState } from 'react';
import { getBlogs } from '../api';

// The navbar and footer ask the same question; share one request between them.
let request: Promise<boolean> | null = null;
const checkForPosts = () => request ??= getBlogs()
  .then(({ data }) => Array.isArray(data) && data.some(post => post.status === 'published' && !post.coming_soon))
  .catch(error => { request = null; throw error; });

export function usePublishedBlogs() {
  const [hasPosts, setHasPosts] = useState(false);
  useEffect(() => {
    let active = true;
    checkForPosts().then(result => { if (active) setHasPosts(result); }).catch(() => { /* Keep unavailable blog links out of the navigation. */ });
    return () => { active = false; };
  }, []);
  return hasPosts;
}
