import { stripMarkdown } from './stripMarkdown';

/** "CeylonQuant — AI-Powered Stock Market Intelligence" becomes a name and a line that explains it. */
export function splitTitle(title: string): { name: string; tagline: string } {
  const [name, ...rest] = title.split(/\s+[—–|]\s+|:\s+/);
  return { name: name.trim(), tagline: rest.join(', ').trim() };
}

const splitSentences = (text: string) => text.replace(/([.!?])\s+(?=[A-Z“"'])/g, '$1\u0000').split('\u0000').filter(Boolean);

/** Whole sentences up to a limit, so a preview never stops in the middle of a thought. */
export function summarise(markdown: string, limit = 200): string {
  let summary = '';
  for (const sentence of splitSentences(stripMarkdown(markdown))) {
    if (summary && summary.length + sentence.length > limit) break;
    summary = summary ? `${summary} ${sentence}` : sentence;
  }
  return summary;
}

/** Breaks long plain paragraphs at sentence ends. Lists, headings and short paragraphs are left alone. */
export function shortParagraphs(markdown: string, limit = 300): string {
  return markdown.split(/\n{2,}/).flatMap(block => {
    if (block.length <= limit || /^\s*(?:[-*+>#]|\d+\.)/.test(block)) return [block];
    const parts: string[] = [];
    for (const sentence of splitSentences(block)) {
      const last = parts.at(-1);
      if (last !== undefined && last.length + sentence.length <= limit) parts[parts.length - 1] = `${last} ${sentence}`;
      else parts.push(sentence);
    }
    return parts;
  }).join('\n\n');
}

/** Splits a project description into the opening summary and the case study that follows it. */
export function caseStudy(description: string): { lead: string; body: string } {
  let text = description.replace(/\r\n/g, '\n').trim();
  // Some descriptions were typed as plain text, with a bare line above each part. Treat it as a heading.
  if (!/^#{1,6}\s/m.test(text)) {
    text = text.replace(/(^|\n\n)([A-Z][^\n.:!?]{2,48})\n(?=\S)/g, '$1## $2\n\n');
  }
  const blocks = text.split(/\n{2,}/).map(block => block.trim()).filter(block => block && !/^-{3,}$/.test(block));
  if (/^#{1,6}\s+(?:project\s+)?overview\s*$/i.test(blocks[0] ?? '')) blocks.shift();
  const isProse = blocks.length > 0 && !/^(?:#{1,6}\s|[-*+>]\s|\d+\.\s|!\[|`{3})/.test(blocks[0]);
  return { lead: isProse ? stripMarkdown(blocks[0]) : '', body: blocks.slice(isProse ? 1 : 0).join('\n\n') };
}

/** Some generated articles put a whole numbered list on one line: "1. … 2. … 3. …". Give each step its own. */
export function separateSteps(markdown: string): string {
  let inCode = false;
  return markdown.split('\n').map(line => {
    if (/^\s*`{3}/.test(line)) inCode = !inCode;
    if (inCode || !/^1\.\s/.test(line) || !/\s2\.\s+\S/.test(line)) return line;
    let result = '';
    let rest = line;
    for (let step = 2; ; step++) {
      const next = new RegExp(`[.!?)]\\s+${step}\\.\\s+(?=[A-Z\`*])`).exec(rest);
      if (!next) return result + rest;
      result += `${rest.slice(0, next.index + 1)}\n${step}. `;
      rest = rest.slice(next.index + next[0].length);
    }
  }).join('\n');
}
