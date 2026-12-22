import { useCallback, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { getBlog, postComment } from '../api';
import { errorMessage } from '../api/errors';
import type { Blog } from '../api/types';
import LoadError from '../components/LoadError';
import MarkdownRenderer from '../components/MarkdownRenderer';
import NotFoundMessage from '../components/NotFoundMessage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useRemote } from '../hooks/useRemote';
import { fullDate } from '../lib/dates';
import { thumbnail } from '../lib/images';
import { separateSteps } from '../lib/text';

export default function BlogPost() {
  const { slug = '' } = useParams();
  // Remount per article, so a half-written comment never follows the reader to another one.
  return <ArticlePage key={slug} slug={slug} />;
}

function ArticlePage({ slug }: { slug: string }) {
  const { data: post, error, retry } = useRemote(`blog-${slug}`, useCallback(() => getBlog(slug), [slug]));
  const missing = isAxiosError(error) && error.response?.status === 404;
  useDocumentTitle(post?.title ?? (missing ? 'Post not found' : error ? 'Blog' : undefined));

  if (missing) return <NotFoundMessage title="Post not found" to="/blog" link="All articles" />;
  if (error) return <div className="section wrap min-h-[70vh]"><LoadError subject="this article" onRetry={retry} /></div>;
  if (!post) return (
    <div className="section wrap min-h-screen" role="status" aria-busy="true" aria-label="Loading article">
      <div className="mx-auto max-w-[43rem]"><div className="skeleton mb-4 h-12" /><div className="skeleton mb-10 h-12 w-2/3" /><div className="skeleton h-96" /></div>
    </div>
  );
  return <Article post={post} />;
}

function Article({ post }: { post: Blog }) {
  const content = separateSteps(post.content.replace(/^\s*New blog content here\.\.\.\s*/i, ''));
  const minutes = Math.max(1, Math.ceil(content.split(/\s+/).filter(Boolean).length / 200));
  const published = post.published_at || post.created_at;

  return (
    <div className="section">
      <div className="wrap">
        <div className="mx-auto max-w-[43rem]">
          <article>
            <Link to="/blog" className="quiet-link mb-6 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold"><FiArrowLeft size={16} aria-hidden="true" /> All articles</Link>
            <header className="mb-9">
              <h1 className="text-[2rem] font-semibold leading-[1.15] tracking-[-0.035em] sm:text-[2.75rem]">{post.title}</h1>
              {post.excerpt && <p className="mt-5 font-reading text-lg leading-relaxed text-soft sm:text-xl">{post.excerpt}</p>}
              <p className="mt-5 text-sm text-soft"><time dateTime={new Date(published).toISOString()}>{fullDate(published)}</time><span aria-hidden="true" className="mx-2.5">/</span>{minutes} min read</p>
            </header>
            {post.cover_image && <img src={thumbnail(post.cover_image, 1200)} alt="" width={1200} height={630} fetchPriority="high" className="mb-10 aspect-[40/21] w-full rounded-md border border-line bg-sand object-cover" />}
            <MarkdownRenderer content={content} variant="article" />
          </article>
          <Comments post={post} />
        </div>
      </div>
    </div>
  );
}

function Comments({ post }: { post: Blog }) {
  const [form, setForm] = useState({ name: '', email: '', body: '' });
  const [sending, setSending] = useState(false);
  const comments = post.comments ?? [];
  const change = (key: keyof typeof form, value: string) => setForm(previous => ({ ...previous, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    try {
      await postComment(post.id, form);
      toast.success('Thank you. Your comment will appear once I have approved it.');
      setForm({ name: '', email: '', body: '' });
    } catch (error) {
      toast.error(errorMessage(error, 'Your comment could not be sent. Please try again.'));
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby="comments" className="mt-16 border-t border-line-strong pt-10">
      <h2 id="comments" className="text-2xl font-semibold tracking-tight">{comments.length ? `Comments (${comments.length})` : 'Leave a comment'}</h2>
      {comments.length > 0 && (
        <ul className="mb-10 mt-4 divide-y divide-line">
          {comments.map(comment => (
            <li key={comment.id} className="py-5">
              <p className="flex flex-wrap items-baseline gap-x-3"><span className="font-semibold">{comment.name}</span><span className="text-sm text-soft">{fullDate(comment.created_at, 'short')}</span></p>
              <p className="mt-1.5 whitespace-pre-line break-words">{comment.body}</p>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label htmlFor="comment-name" className="field-label">Name</label><input id="comment-name" required maxLength={100} autoComplete="name" value={form.name} onChange={event => change('name', event.target.value)} className="field" /></div>
          <div><label htmlFor="comment-email" className="field-label">Email <span className="font-normal text-soft">(never shown)</span></label><input id="comment-email" type="email" required maxLength={255} autoComplete="email" value={form.email} onChange={event => change('email', event.target.value)} className="field" /></div>
        </div>
        <div><label htmlFor="comment-body" className="field-label">Comment</label><textarea id="comment-body" required rows={4} maxLength={2000} value={form.body} onChange={event => change('body', event.target.value)} className="field" /></div>
        <button type="submit" disabled={sending} className="btn-primary">{sending ? 'Sending…' : 'Post comment'}</button>
      </form>
    </section>
  );
}
