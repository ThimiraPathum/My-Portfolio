# Verification and file inventory

Latest backend verification on 2026-10-29 before push; earlier frontend and transport checks below were performed on 2026-10-28.

## Results

- Full backend suite after article-depth and presentation improvements: **108 tests, 384 assertions passed**, PHP 8.5.8 / PHPUnit 11.5.56. Includes 92 Blog Agent tests and 16 existing backend tests. New checks cover outline-like drafts, collapsed vs multiline lists, preprocessing/leakage heading distinctions, numbered references outside code fences, and relevant contiguous source windows with retained offsets and hashes. Earlier passage-selection, semantic-rejection, repair-budget and quota tests remain in the suite. Provider responses are mocked.
- Frontend build after the reading-layout changes passed. The revised 705-word body was inspected in a local browser preview at the available approximately 855px viewport: title/excerpt/date/read time, body, citations, code, checklist and references. A separate 375px device preview was not available in the browser interface and is not claimed.
- The reviewed replacement article's Python snippet executed successfully with local scikit-learn 1.9.1, returning five CV scores and a valid held-out score. No benchmark claims or scores were added to the article. The production post body was not overwritten.
- Frontend production build: TypeScript and Vite passed. All nine category cover assets are included.
- PHP syntax checks on the command, services and modified configuration: passed.
- Laravel Pint formatting applied to the new/rewritten PHP implementation and tests.
- Git whitespace/diff validation: passed.
- GitHub workflow YAML and both Compose files: parsed successfully. Extracted SSH deployment shell scripts passed `bash -n`.
- `docker compose config` verified both the base configuration and optional AI-key overlay using dummy credentials. The base file does not inject an empty key over server settings; the optional overlay injects the key without setting the model. Named volumes are unchanged.
- SVG XML and dimensions checked for all nine original category covers.
- Live public-source smoke test successfully retrieved bounded text from OpenSSH `sshd`, Scikit-learn common pitfalls, the A24 Past Lives page and Celine Song's A24 note. TLS verification stayed enabled. Local Windows PHP required its installed CA certificate bundle to be explicitly configured for this test; Docker installs the normal system CA certificates.
- Three example articles rendered from labelled synthetic test fixtures. No real Groq generation or production article publication was performed by these tests.

## Limits of these results

The Groq responses, semantic reviewer and full article-generation examples are mocked. A working production key, live Groq quota, the server's exact environment, scheduler execution and the deployed Docker image have not been independently verified by these local tests. The local PHP version differs from the deployment's PHP 8.4; the GitHub validation job runs on PHP 8.4. No claim is made that a live model always spots false paraphrases, unsafe guidance or hidden factual claims. Draft-only remains the recommended setting.

The Windows execution sandbox's PHP readability check initially blocked Composer's bootstrap. The local test suite was run with approved execution outside that sandbox, still using in-memory SQLite and mocked external APIs. A later approval-service usage limit interrupted one final verification attempt; after the user resumed the task, the complete suite above passed.

## Modified files

| File | Change |
| --- | --- |
| `.github/workflows/deploy.yml` | Optional GitHub AI key forwarding, optional Compose overlay, meaningful syntax failure handling, backend test gate. |
| `Dockerfile` | System CA certificates and cURL availability check. |
| `backend/.env.example` | Documents current model, URL, draft-only default and output budget; contains no actual credentials. |
| `backend/app/Console/Commands/GenerateBlogPost.php` | Thin locked command, manual sources, dry-run/draft options, safe diagnostics. |
| `backend/config/filesystems.php` | Dedicated private evidence disk in persistent storage. |
| `backend/config/logging.php` | Defines the stdout log channel already selected by Docker. |
| `backend/routes/console.php` | Retains daily 09:00 and adds overlap protection. |
| `frontend/src/pages/BlogPost.tsx` | Article header, excerpt, reading time, reading column and accessible comment field labels. |
| `frontend/src/components/MarkdownRenderer.tsx` | Opt-in article typography and compact numbered source links. |
| `frontend/src/index.css` | Scoped long-form article reading styles. |

## New files

| File | Responsibility |
| --- | --- |
| `backend/app/Services/BlogAgent/AgentException.php` | Safe application-owned failure codes. |
| `backend/app/Console/Commands/ShowBlogReport.php` | Read-only private rejection report inspection with secret redaction and path validation. |
| `backend/app/Services/BlogAgent/ArticleRenderer.php` | Verified source links and category covers. |
| `backend/app/Services/BlogAgent/BlogAgent.php` | End-to-end orchestration and publication gate. |
| `backend/app/Services/BlogAgent/GroqClient.php` | TLS, structured output, bounded retry/backoff and safe API errors. |
| `backend/app/Services/BlogAgent/EvidenceCatalog.php` | Verbatim passage catalogue, model-selected ID resolution and compact review/revision references. |
| `backend/app/Services/BlogAgent/Prompts.php` | Shared accuracy policy and category/stage instructions. |
| `backend/app/Services/BlogAgent/PublicDns.php` | Public-address validation and DNS pin selection. |
| `backend/app/Services/BlogAgent/QualityGate.php` | Deterministic and editorial gates; mandatory safety holds. |
| `backend/app/Services/BlogAgent/ResearchService.php` | Source sufficiency, freshness and mirror checks. |
| `backend/app/Services/BlogAgent/SafeSourceFetcher.php` | URL policy and bounded HTML/text extraction. |
| `backend/app/Services/BlogAgent/Schemas.php` | Output schemas and local structural validation. |
| `backend/app/Services/BlogAgent/SourceTransport.php` | Isolated pinned cURL requests with byte/time limits. |
| `backend/app/Services/BlogAgent/TopicSelector.php` | Categories, duplicate checks and topic timeliness. |
| `backend/config/blog_agent.php` | Environment/configuration, retrieval allowlist and limits. |
| `backend/config/blog_topics.php` | Curated topic/source candidates across all requested categories. |
| `backend/tests/Feature/BlogAgentApiTest.php` | Provider response/failure/retry coverage. |
| `backend/tests/Feature/BlogAgentEvidenceTest.php` | Passage preservation, wire format, reference resolution and semantic-gate regressions. |
| `backend/tests/Feature/BlogAgentQualityTest.php` | Evidence, editorial, Markdown and safety regressions. |
| `backend/tests/Feature/BlogAgentResearchTest.php` | Retrieval, SSRF, freshness, extraction and size tests. |
| `backend/tests/Feature/BlogAgentTest.php` | Generation, persistence, drafts, publication, retries and duplicates. |
| `backend/tests/Support/BlogAgentFixtures.php` | Clearly synthetic source, article and reviewer fixtures. |
| `docker-compose.ai.yml` | Optional key-only runtime overlay. |
| `docs/blog-agent-v2/README.md` | Architecture, limitations, configuration and exact rollout/verification instructions. |
| `docs/blog-agent-v2/VERIFICATION.md` | This report and full file inventory. |
| `docs/blog-agent-v2/editorial/cross-validation-revised.md` | Reviewed replacement body for post #62; not automatically published. |
| `docs/blog-agent-v2/examples/ai_ml.md` | Simulated AI/ML example. |
| `docs/blog-agent-v2/examples/cybersecurity.md` | Simulated cautious technical example. |
| `docs/blog-agent-v2/examples/film_tv.md` | Simulated editorial example. |
| `frontend/public/images/blog-categories/ai_ml.svg` | Original AI/ML illustration. |
| `frontend/public/images/blog-categories/cybersecurity.svg` | Original cybersecurity illustration. |
| `frontend/public/images/blog-categories/databases_tools.svg` | Original database/tools illustration. |
| `frontend/public/images/blog-categories/devops.svg` | Original DevOps illustration. |
| `frontend/public/images/blog-categories/film_tv.svg` | Original film/TV illustration. |
| `frontend/public/images/blog-categories/games.svg` | Original games illustration. |
| `frontend/public/images/blog-categories/science.svg` | Original science illustration. |
| `frontend/public/images/blog-categories/software.svg` | Original software illustration. |
| `frontend/public/images/blog-categories/web_mobile.svg` | Original web/mobile illustration. |

No database migrations, dependency additions, production `.env` edits, old-post rewrites, authentication changes or volume changes were made.
