<?php

namespace App\Services\BlogAgent;

class ResearchService
{
    public function __construct(private SafeSourceFetcher $fetcher) {}

    public function collect(array $topic): array
    {
        if ($topic['outdated']) {
            throw new AgentException('topic_outdated_review_required');
        }
        $sources = [];
        $failures = [];
        foreach (array_slice(array_unique($topic['sources']), 0, min(5, config('blog_agent.max_sources'))) as $url) {
            try {
                $source = $this->fetcher->fetch($url);
                // Mirrored pages do not count as additional evidence.
                if (in_array($source['sha256'], array_column($sources, 'sha256'), true)) {
                    continue;
                }
                $source['id'] = 'S'.(count($sources) + 1);
                $sources[] = $source;
            } catch (AgentException $e) {
                // Fail closed below; never substitute LLM memory for retrieval.
                $failures[] = $e->reason;
            }
        }
        if (count($sources) < max(2, config('blog_agent.min_sources'))) {
            throw new AgentException('research_insufficient_sources'.($failures ? ':'.implode(',', array_unique($failures)) : ''));
        }
        if ($topic['time_sensitive']) {
            $fresh = array_filter($sources, fn ($s) => $s['published_at'] && strtotime($s['published_at']) >= now()->subDays(config('blog_agent.fresh_days'))->timestamp);
            if (count($fresh) < 2) {
                throw new AgentException('research_fresh_evidence_required');
            }
        }

        // Bound total research context, not just each fetched document. Keep
        // the full-extraction hash as provenance and hash the exact excerpt sent.
        $perSource = intdiv(min(24000, max(1000, (int) config('blog_agent.research_chars'))), count($sources));
        foreach ($sources as &$source) {
            $source['document_sha256'] = $source['sha256'];
            [$source['text'], $source['excerpt_offset']] = $this->excerpt($source['text'], $topic['title'] ?? '', $perSource);
            $source['sha256'] = hash('sha256', $source['text']);
        }
        unset($source);

        return $sources;
    }

    private function excerpt(string $text, string $title, int $limit): array
    {
        $terms = array_values(array_unique(array_filter(preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower($title)),
            fn ($term) => mb_strlen($term) >= 4 && ! in_array($term, ['with', 'from', 'into', 'using', 'understanding', 'about', 'through'], true))));
        $bestOffset = 0;
        $bestScore = -1;
        $last = max(0, mb_strlen($text) - $limit);
        $offsets = [0, $last];
        for ($offset = max(1, intdiv($limit, 4)); $offset < $last; $offset += max(1, intdiv($limit, 4))) {
            $offsets[] = $offset;
        }
        sort($offsets);
        foreach (array_unique($offsets) as $offset) {
            $window = mb_strtolower(mb_substr($text, $offset, $limit));
            $score = 0;
            foreach ($terms as $term) {
                $count = preg_match_all('/\b'.preg_quote(preg_replace('/s$/u', '', $term), '/').'s?\b/u', $window);
                $score += $count ? 8 + min(4, $count) : 0;
            }
            if ($score > $bestScore) {
                $bestScore = $score;
                $bestOffset = $offset;
            }
        }
        // Select one contiguous source window, never stitch passages into a quote.
        $excerpt = mb_substr($text, $bestOffset, $limit);
        if ($bestOffset > 0 && preg_match('/^\S+\s+/u', $excerpt, $match)) {
            $bestOffset += mb_strlen($match[0]);
            $excerpt = mb_substr($excerpt, mb_strlen($match[0]));
        }
        if ($bestOffset + mb_strlen($excerpt) < mb_strlen($text)) {
            $excerpt = preg_replace('/\s+\S*$/u', '', $excerpt);
        }

        return [$excerpt, $bestOffset];
    }
}
