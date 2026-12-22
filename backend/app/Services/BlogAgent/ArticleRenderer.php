<?php

namespace App\Services\BlogAgent;

class ArticleRenderer
{
    public function markdown(array $draft, array $sources): string
    {
        $text = [];
        $used = [];
        $numbers = [];
        foreach ($draft['blocks'] as $block) {
            if ($block['heading'] !== '') {
                $text[] = '## '.$block['heading'];
            }
            $citations = [];
            foreach ($block['evidence'] as $evidence) {
                $id = $evidence['source_id'];
                $source = collect($sources)->firstWhere('id', $id);
                if ($source) {
                    $numbers[$id] ??= count($numbers) + 1;
                    $citations[$id] = '['.$numbers[$id].']('.$source['url'].')';
                    $used[$id] = $source;
                }
            }
            $body = trim($block['text']);
            // References cannot be appended inside a code fence or a list item.
            $separator = preg_match('/```\s*$|^\s*(?:[-*+] |\d+[.)] )/m', $body) ? "\n\n" : ' ';
            $text[] = $body.($citations ? $separator.implode(' ', $citations) : '');
        }
        $text[] = '## References';
        $references = [];
        foreach ($used as $id => $source) {
            $label = preg_replace('/[\[\]<>`*_\r\n]/', '', $source['title']);
            $references[] = $numbers[$id].'. ['.$label.']('.$source['url'].') (accessed '.substr($source['retrieved_at'], 0, 10).').';
        }
        $text[] = implode("\n", $references);

        return implode("\n\n", $text);
    }

    public function cover(string $category): string
    {
        $known = ['ai_ml', 'software', 'devops', 'cybersecurity', 'web_mobile', 'games', 'film_tv', 'science', 'databases_tools'];

        return '/images/blog-categories/'.(in_array($category, $known, true) ? $category : 'software').'.svg';
    }
}
