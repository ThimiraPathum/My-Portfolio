import { lazy, Suspense } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getSafeUrl } from '../api';

const CodeBlock = lazy(() => import('./CodeBlock'));

interface MarkdownRendererProps {
  content: string;
  className?: string;
  /** Articles use the reading typeface, and numbered links become source markers. */
  variant?: 'default' | 'article';
  /** The level the text's own headings start at, so they follow on from the page's. */
  topHeading?: 2 | 3 | 4;
}

type MarkdownTree = { children: { type: string; depth?: number }[] };

/** Text saved in the admin may start its headings at any level; line them up with the page. */
function startHeadingsAt({ top }: { top: number }) {
  return (tree: MarkdownTree) => {
    const headings = tree.children.filter(node => node.type === 'heading');
    const shift = top - Math.min(...headings.map(node => node.depth ?? top));
    headings.forEach(node => { node.depth = Math.min(6, (node.depth ?? top) + shift); });
  };
}

// Typography lives in the .markdown and .reading rules in index.css.
const components: Components = {
  code: ({ className, children }) => {
    const language = /language-([\w-]+)/.exec(className ?? '')?.[1];
    const value = String(children).replace(/\n$/, '');
    // Fenced code without a language still belongs in a block.
    if (!language && !value.includes('\n')) return <code>{children}</code>;
    return (
      <Suspense fallback={<pre className="my-6 overflow-auto rounded-md border border-line bg-sand p-4 text-sm"><code>{value}</code></pre>}>
        <CodeBlock language={language ?? 'text'} value={value} />
      </Suspense>
    );
  },
  pre: ({ children }) => <>{children}</>,
  a: ({ href, children }) => /^\/(?!\/)|^#/.test(href ?? '')
    ? <a href={href}>{children}</a>
    : <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
  img: ({ src, alt }) => <img src={getSafeUrl(typeof src === 'string' ? src : '')} alt={alt ?? ''} loading="lazy" decoding="async" />,
  table: ({ children }) => <div className="table-scroll" tabIndex={0} role="region" aria-label="Table"><table>{children}</table></div>,
};

const articleComponents: Components = {
  ...components,
  a: ({ href, children }) => /^\d+$/.test(String(children))
    ? <sup className="citation"><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Source ${String(children)}`}>[{children}]</a></sup>
    : <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
};

export default function MarkdownRenderer({ content, className = '', variant = 'default', topHeading = 2 }: MarkdownRendererProps) {
  if (!content) return null;
  const article = variant === 'article';
  return (
    <div className={`markdown ${article ? 'reading' : ''} ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm, [startHeadingsAt, { top: topHeading }]]} components={article ? articleComponents : components}>{content}</ReactMarkdown>
    </div>
  );
}
