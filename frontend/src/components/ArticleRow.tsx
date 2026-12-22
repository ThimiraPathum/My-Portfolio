import { Link } from 'react-router-dom';
import type { Blog } from '../api/types';
import { fullDate } from '../lib/dates';
import { thumbnail } from '../lib/images';

/** One line of the journal: date, headline and summary, with the cover kept small. */
export default function ArticleRow({ post, showCover = false, heading: Heading = 'h3' }: { post: Blog; showCover?: boolean; heading?: 'h2' | 'h3' }) {
  const cover = showCover && post.cover_image;
  const text = (
    <div className="min-w-0 flex-1">
      <Heading className="text-lg font-semibold leading-snug tracking-tight group-hover:text-gold-text sm:text-xl">{post.title}</Heading>
      {post.excerpt && <p className="mt-1.5 line-clamp-2 max-w-[42rem] text-soft">{post.excerpt}</p>}
    </div>
  );
  const row = 'grid gap-x-8 gap-y-1.5 py-6 md:grid-cols-[7.5rem_minmax(0,1fr)]';
  const date = <p className="text-sm tabular-nums text-soft md:pt-1">{post.coming_soon ? 'Coming soon' : fullDate(post.published_at || post.created_at, 'short')}</p>;

  if (post.coming_soon) return <div className={row}>{date}{text}</div>;
  return (
    <Link to={`/blog/${post.slug}`} className={`group ${row}`}>
      {date}
      <div className="flex items-start gap-5 sm:gap-8">
        {text}
        {cover && <img src={thumbnail(cover, 400)} alt="" width={400} height={210} loading="lazy" decoding="async" className="mt-1 hidden aspect-[40/21] w-36 shrink-0 rounded border border-line bg-sand object-cover sm:block lg:w-44" />}
      </div>
    </Link>
  );
}
