import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { getBlogs } from '../api';
import { useRemote } from '../hooks/useRemote';
import ArticleRow from './ArticleRow';
import LoadError from './LoadError';
import Reveal from './Reveal';
import SectionTitle from './SectionTitle';

export default function RecentBlogs() {
  const { data = [], error, loading, retry } = useRemote('blogs', getBlogs);
  const posts = data.filter(post => post.status === 'published' && !post.coming_soon).slice(0, 3);
  if (!loading && !error && posts.length === 0) return null;

  return (
    <section id="blog-preview-section" aria-busy={loading} className="section band">
      <div className="wrap split">
        <div>
          <SectionTitle title="From the blog" />
          <Link to="/blog" className="text-link mt-2 inline-flex min-h-11 items-center gap-2 text-[0.9375rem]">All articles <FiArrowRight className="arrow" size={16} aria-hidden="true" /></Link>
        </div>
        {error ? <LoadError subject="articles" onRetry={retry} /> : loading ? (
          <div className="skeleton h-80" role="status" aria-label="Loading articles" />
        ) : (
          <Reveal><ul className="divide-y divide-line-strong/60 border-y border-line-strong/60">{posts.map(post => <li key={post.id}><ArticleRow post={post} /></li>)}</ul></Reveal>
        )}
      </div>
    </section>
  );
}
