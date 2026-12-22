import type { Blog } from '../api/types';
import { useEffect, useState } from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiClock, FiMessageSquare } from 'react-icons/fi';
import { getBlog, postComment, getSafeUrl } from '../api';
import toast from 'react-hot-toast';
import MarkdownRenderer from "../components/MarkdownRenderer";
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function BlogPost() {
  const { slug } = useParams();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', body: '' });
  const [commenting, setCommenting] = useState(false);
  useDocumentTitle(error ? 'Post not found' : blog?.title);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    if (slug) {
      getBlog(slug)
        .then(({ data }) => { if (active) setBlog(data); })
        .catch(() => { if (active) setError(true); })
        .finally(() => { if (active) setLoading(false); });
    }
    return () => { active = false; };
  }, [slug]);

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blog) return;
    if (!form.name || !form.email || !form.body) return toast.error('Fill in all fields');
    setCommenting(true);
    try {
      await postComment(blog.id, form);
      toast.success('Comment submitted! Waiting for approval.');
      setForm({ name: '', email: '', body: '' });
    } catch {
      toast.error('Failed to post comment.');
    } finally {
      setCommenting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20">
        <h1 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Post not found</h1>
        <NavLink to="/blog" style={{ color: 'var(--accent-primary)' }}>← Back to Blog</NavLink>
      </div>
    );
  }

  const cleanContent = (blog?.content || '').replace(/^\s*New blog content here\.\.\.\s*/i, '');
  const readingMinutes = Math.max(1, Math.ceil(cleanContent.split(/\s+/).filter(Boolean).length / 200));
  const publishedDate = new Date(blog.published_at || blog.created_at);

  return (
    <main className="pt-28 md:pt-32 pb-20 px-5 sm:px-8 min-h-screen">
      <div className="max-w-[960px] mx-auto">
        <NavLink to="/blog" className="inline-flex items-center gap-2 text-sm mono mb-8 transition-colors"
          style={{ color: 'var(--accent-primary)' }}>
          <FiArrowLeft aria-hidden="true" /> All articles
        </NavLink>

        <motion.article initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <header className="mb-10 md:mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] mb-5" style={{ color: 'var(--accent-primary)' }}>Journal</p>
            <h1 className="text-[2.1rem] sm:text-5xl md:text-[3.5rem] font-semibold leading-[1.12] tracking-[-0.035em] max-w-[24ch] mb-6" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              {blog.title}
            </h1>
            {blog.excerpt && <p className="text-lg md:text-xl leading-relaxed max-w-[65ch] mb-6" style={{ color: 'var(--text-secondary)' }}>{blog.excerpt}</p>}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
              <time dateTime={publishedDate.toISOString()}>{publishedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</time>
              <span className="inline-flex items-center gap-2"><FiClock aria-hidden="true" /> {readingMinutes} min read</span>
            </div>
            {blog.cover_image && (
              <div className="w-full aspect-[2/1] overflow-hidden rounded-2xl" style={{ border: '1px solid var(--border)' }}>
                 <img src={getSafeUrl(blog.cover_image)} alt="" className="w-full h-full object-cover" />
              </div>
            )}
          </header>

          <div className="max-w-[720px] mx-auto"><MarkdownRenderer content={cleanContent || blog.content} variant="article" /></div>
        </motion.article>

        {/* Comments Section */}
        <div className="max-w-[720px] mx-auto mt-16 pt-10" style={{ borderTop: '1px solid var(--border)' }}>
          <h3 className="text-2xl font-bold flex items-center gap-2 mb-8" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
            <FiMessageSquare style={{ color: 'var(--accent-primary)' }} /> Comments ({blog.comments?.length || 0})
          </h3>

          <div className="space-y-6 mb-10">
            {blog.comments?.map((comment) => (
              <div key={comment.id} className="glass p-5 flex gap-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold uppercase shrink-0"
                  style={{ background: 'rgba(232, 116, 29, 0.1)', color: 'var(--accent-primary)' }}>
                  {comment.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-base gap-3 mb-1">
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{comment.name}</span>
                    <span className="text-xs mono" style={{ color: 'var(--text-secondary)' }}>{new Date(comment.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{comment.body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="glass p-6 md:p-8">
            <h4 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Leave a Reply</h4>
            <form onSubmit={submitComment} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" aria-label="Name" autoComplete="name" placeholder="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                  style={{ background: 'var(--bg-primary)', border: '1px solid rgba(232, 116, 29, 0.2)', color: 'var(--text-primary)' }} />
                <input type="email" aria-label="Email (will not be published)" autoComplete="email" placeholder="Email (will not be published)" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                  style={{ background: 'var(--bg-primary)', border: '1px solid rgba(232, 116, 29, 0.2)', color: 'var(--text-primary)' }} />
              </div>
              <textarea aria-label="Comment" placeholder="Share your thoughts..." rows={4} required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="w-full rounded-xl px-4 py-3 text-sm outline-none resize-none transition-all"
                style={{ background: 'var(--bg-primary)', border: '1px solid rgba(232, 116, 29, 0.2)', color: 'var(--text-primary)' }} />
              <button type="submit" disabled={commenting}
                className="btn-gradient px-6 py-3 rounded-lg text-sm font-semibold disabled:opacity-50">
                {commenting ? 'Submitting...' : 'Post Comment'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
