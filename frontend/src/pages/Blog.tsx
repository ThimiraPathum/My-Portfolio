import { useState } from 'react';
import { getBlogs } from '../api';
import ArticleRow from '../components/ArticleRow';
import LoadError from '../components/LoadError';
import SectionTitle from '../components/SectionTitle';
import { useRemote } from '../hooks/useRemote';

const PAGE = 10;
// Kept between visits, so Back returns to a list of the same length.
let lastCount = PAGE;

export default function BlogList() {
  const { data: posts = [], error, loading, retry } = useRemote('blogs', getBlogs);
  const [count, setCount] = useState(lastCount);
  const showMore = () => { lastCount = count + PAGE; setCount(lastCount); };

  return (
    <section aria-busy={loading} className="section min-h-screen">
      <div className="wrap">
        <SectionTitle title="Blog">Notes on software, AI and security, with the occasional film or game.</SectionTitle>
        <div className="mt-10 max-w-[60rem]">
          {error ? <LoadError subject="articles" onRetry={retry} /> : loading ? (
            // As tall as the list it stands in for, so nothing jumps when the articles arrive.
            <div className="space-y-7" role="status" aria-label="Loading articles">{Array.from({ length: PAGE }, (_, row) => <div key={row} className="skeleton h-44 md:h-[7.35rem]" />)}</div>
          ) : posts.length === 0 ? <p className="text-soft">No articles published yet.</p> : (
            <>
              <ul className="divide-y divide-line border-y border-line-strong">{posts.slice(0, count).map(post => <li key={post.id}><ArticleRow heading="h2" post={post} showCover /></li>)}</ul>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                {count < posts.length && <button type="button" onClick={showMore} className="btn-outline">Show more articles</button>}
                <p className="text-sm text-soft">Showing {Math.min(count, posts.length)} of {posts.length}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
