import { useState } from "react";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import type { CSSProperties } from 'react';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import php from 'react-syntax-highlighter/dist/esm/languages/prism/php';
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go';
import docker from 'react-syntax-highlighter/dist/esm/languages/prism/docker';
import markdown from 'react-syntax-highlighter/dist/esm/languages/prism/markdown';
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('typescript', typescript);
SyntaxHighlighter.registerLanguage('jsx', jsx);
SyntaxHighlighter.registerLanguage('tsx', tsx);
SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('bash', bash);
SyntaxHighlighter.registerLanguage('json', json);
SyntaxHighlighter.registerLanguage('yaml', yaml);
SyntaxHighlighter.registerLanguage('sql', sql);
SyntaxHighlighter.registerLanguage('java', java);
SyntaxHighlighter.registerLanguage('css', css);
SyntaxHighlighter.registerLanguage('php', php);
SyntaxHighlighter.registerLanguage('go', go);
SyntaxHighlighter.registerLanguage('docker', docker);
SyntaxHighlighter.registerLanguage('markdown', markdown);

const tokens = (names: string, style: CSSProperties) => Object.fromEntries(names.split(' ').map(name => [name, style]));

// Every colour here passes AA contrast on the sand background.
const theme: Record<string, CSSProperties> = {
  'code[class*="language-"]': { color: '#3a352b', background: 'none', whiteSpace: 'pre', tabSize: 2 },
  'pre[class*="language-"]': { color: '#3a352b', overflow: 'auto' },
  ...tokens('comment prolog doctype cdata', { color: '#6f6856', fontStyle: 'italic' }),
  ...tokens('punctuation operator', { color: '#655d4c' }),
  ...tokens('keyword atrule important selector', { color: '#8c3f1d' }),
  ...tokens('string char attr-value regex inserted', { color: '#4c6326' }),
  ...tokens('number boolean constant symbol variable', { color: '#8a5a00' }),
  ...tokens('function class-name tag builtin', { color: '#6d4a12', fontWeight: 600 }),
  ...tokens('attr-name property', { color: '#7a4a2a' }),
  ...tokens('deleted', { color: '#a03030' }),
};

interface CodeBlockProps {
  language: string;
  value: string;
}

export default function CodeBlock({ language, value }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(value); } catch { return; /* The browser refused clipboard access. */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="my-6 overflow-hidden rounded-md border border-line bg-sand font-sans">
      <div className="flex items-center justify-between border-b border-line pl-4 pr-1 text-xs text-soft">
        <span>{language === 'text' ? 'Code' : language}</span>
        <button type="button" onClick={handleCopy} className="min-h-9 px-3 font-semibold hover:text-ink" aria-live="polite">{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <SyntaxHighlighter language={language} style={theme}
        customStyle={{ margin: 0, padding: '1rem', background: 'transparent', fontSize: '0.875rem', lineHeight: 1.65 }}
        codeTagProps={{ style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }}>
        {value}
      </SyntaxHighlighter>
    </div>
  );
}
