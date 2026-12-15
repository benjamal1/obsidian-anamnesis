# Finding note connections cheaply (2026-12-15)

## Question

> Idk if I like this feature as is. Seems like a repeat of suggested connections. I'd rather you highlight a portion of the text (word, paragraph, section) or you ask the agent in the chat interface for a connection between notes. Either ask if you have one in particular in mind, or more generally. Either way the agent will give multiple options. Must figure out how to make this efficient. Decision model? small llm? embeddings?

## Short answer

- Existing plugins show "notes like this note" in a panel. Smart Connections Pro adds inline block suggestions. Copilot with Miyo finds notes from a chat request. Both of your variants overlap with these in part.
- No listed plugin starts from a span you chose, names the kind of relation, and asks you to pick.
- Embeddings are cheap at your vault size. Measured here: 2 to 5 ms to embed a query, about 20 ms to compare it with 20,000 chunks.
- The current plugin's LLM call takes 1 to 2 s. One Haiku 5.5 call over 20 candidates costs about $0.0005.
- The usual shape: a cheap stage finds 20 to 50 candidates, a slower stage ranks or explains the top few.
- A typed decision model (Laya, Jev) scores candidates fast but writes no text.

## Findings

### Existing plugins

| Tool | How it works | Does not |
|---|---|---|
| Backlinks, "Unlinked mentions" | Exact match of the note's name ([help](https://help.obsidian.md/plugins/backlinks)) | Match meaning |
| Smart Connections | Local embeddings in `.smart-env`; default `bge-micro-v2` ([issue #1371](https://github.com/brianpetro/obsidian-smart-connections/issues/1371), [model](https://huggingface.co/TaylorAI/bge-micro-v2)). Inline and reranking are Pro ([FAQ](https://smartconnections.app/smart-connections/faq/)) | Give a relation type or reason |
| Similar Notes | Transformers.js, default `all-MiniLM-L6-v2`, about 90 MB ([page](https://community.obsidian.md/plugins/similar-notes)) | Work below note level |
| Copilot v4 | Chat agent calls Miyo, a separate local search service ([docs](https://docs.obsidiancopilot.com/vault-search-and-indexing/), [relevant notes](https://docs.obsidiancopilot.com/relevant-notes)) | Run without Miyo; propose typed links |
| Khoj | Bi-encoder, then cross-encoder rerank, on a server ([docs](https://docs.khoj.dev/features/search/)) | Run without a server |

### Your vault

1,914 notes, about 3.0 million words (counted with `fd` and `wc`; no contents read). About 4 million tokens [estimate], or 17,000 chunks of 230 tokens. Titles alone are about 18,000 tokens.

### Options

Local rows were measured today on this Mac with Transformers.js (q8, CPU, synthetic text).

| Option | Per query | Vault index | Cost | Gives |
|---|---|---|---|---|
| BM25 keyword ([Omnisearch](https://community.obsidian.md/plugins/omnisearch)) | ms [UNVERIFIED] | seconds [UNVERIFIED] | free | Shared words |
| `bge-micro-v2` | 2.5 ms | about 2 min | free | Similar chunks |
| `all-MiniLM-L6-v2` | 1.9 ms | about 3.5 min | free | Same |
| `bge-small-en-v1.5` | 4.5 ms | about 5 min | free | Same, larger |
| Cosine scan, 20,000 x 384 | about 20 ms | about 26 MB | free | No vector database needed |
| Cross-encoder `ms-marco-MiniLM-L-6-v2` | 300 ms per 30 pairs | none | free | Better shortlist order |
| Laya (MLX) | 77 texts/s here (`~/.agents/skills/laya-mlx/SKILL.md`) | none | free | Probabilities, no text |
| Local 3B LLM (MLX) | 23 to 140 tokens/s by chip ([benchmark](https://github.com/Travis-ML/mlx-benchmark)) [UNVERIFIED here] | none | free, about 2 GB RAM | Short reasons |
| Haiku 5.5 via `omp -p` | 1.0 to 1.9 s measured | none | $0.10 in, $0.50 out per MTok ([pricing](https://docs.anthropic.com/en/docs/about-claude/pricing)) | Options with reasons |

Loading an embedding model took 0.75 to 3.4 s, once per session.

### Typical pipeline

1. **Retrieve** (ms): embed the selection or request; take the top 20 to 50 chunks. Optionally add BM25 hits for exact terms.
2. **Rerank** (0.1 to 0.5 s): cross-encoder, or one typed Score question per candidate, sorted in code. Pairwise Choice gained 0.007 nDCG@5 at 4 times the tokens in one study (`~/.agents/skills/system-one/references/pairwise-ranking.md`).
3. **Explain** (1 to 2 s): one LLM call returns 3 options, each with a relation type and a reason.
4. **Reader picks**; the plugin writes the link.

Laya option lists share a token budget, so they stay short. It cannot pick from 1,914 notes in one question.

### Reusable code in `obsidian-plugin/`

- `runAgent` in `src/main.ts`: spawns `omp -p --no-tools --thinking off`, 60 s timeout, default model `anthropic/claude-haiku-5-5`.
- Right-click on a selection or highlight (`resolveLinkTarget` in `src/annotate.ts`).
- `paragraphAround` and `firstHeading` for prompt context.
- `locateLink` to find the link again after the async call; `renameFile` so other links update.

`buildPrompt` sends only title, link text and paragraph. The only vault check is for a note with the exact old name. So "the agent checks the vault" in spec 4.1 is not built. Any retrieval stage is new code.

## What this means for the spec

- Selecting a span and asking in chat can share one pipeline. Only the query text differs.
- Multiple options are cheap at step 1. Reasons for each option need step 3.
- A local index costs a one-time 2 to 5 minute build, about 26 MB, and a model download. Without it, the LLM sees titles only (about 18,000 tokens per call, about $0.002).
- Reading Smart Connections' index is possible ([smart-connections-mcp](https://github.com/cusster/smart-connections-mcp)) but ties Co-reader to its format.
- A typed model adds a Python process beside Obsidian. It gives thresholds, not wording.
- Relation type, reason and the reader's choice are the parts no listed plugin covers.

## Sources

- https://help.obsidian.md/plugins/backlinks
- https://smartconnections.app/smart-connections/faq/
- https://github.com/brianpetro/obsidian-smart-connections/issues/1371
- https://huggingface.co/TaylorAI/bge-micro-v2
- https://community.obsidian.md/plugins/similar-notes
- https://docs.obsidiancopilot.com/vault-search-and-indexing/
- https://docs.khoj.dev/features/search/
- https://community.obsidian.md/plugins/omnisearch
- https://github.com/mizorewww/laya-mlx#performance
- https://github.com/Travis-ML/mlx-benchmark
- https://docs.anthropic.com/en/docs/about-claude/pricing
- https://github.com/cusster/smart-connections-mcp
