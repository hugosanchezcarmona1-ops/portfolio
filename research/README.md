# Technical notes and reproducible results

[Portfolio en español](../README.md) · [English portfolio](../EN.md) · [Interactive demos](https://hugosanchezcarmona1-ops.github.io/portfolio/)

The public examples use fictional data. The static site has no API keys, analytics, tracking scripts or server-side form endpoints. Only the optional offline evaluation scripts require machine learning packages.

## Retrieval

**Question.** Does semantic retrieval find the relevant passage when a customer uses different words from a support article?

**Experiment.** I wrote 16 fictional retail policies and 24 questions with one relevant passage each, then supplied Spanish and English versions. The translations are paired examples. They should not be counted as independent samples. [Inspect the entire dataset](../docs/data/library.json).

| Input | Row order |
| --- | --- |
| Document | ID, Spanish title, English title, Spanish body, English body |
| Query | ID, expected document ID, Spanish question, English question |

Only question text and passage bodies enter the search methods. Titles and answer IDs are withheld from scoring. The expected ID is used to evaluate a ranking after retrieval.

- **BM25** uses a simple lexical baseline. It folds case and accents, splits on non-alphanumerics, counts each query token once and retains stop words. It uses [k1 = 1.2 and b = 0.75](https://lucene.apache.org/core/9_12_1/core/org/apache/lucene/search/similarities/BM25Similarity.html) with a positive log-IDF term. Zero-score documents are excluded. There is no translation, stemming or synonym expansion.
- **MiniLM** uses [paraphrase-multilingual-MiniLM-L12-v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) at revision `e8f8c211226b894fcb81acc59f3b34ba3efd5f42`. [The encoder](encode.py) normalizes 384-dimensional embeddings and computes question–passage dot products. The browser uses [four saved cosine matrices](../docs/data/cosines.json), rounded to six decimals. It never downloads model weights.
- **Ranking** sorts by descending score and breaks ties by document ID. A hit means that the expected passage appears among the first k results. With a single relevant document, recall@k is the fraction of questions with a hit. For MRR@k, a hit at rank r contributes 1/r and a miss contributes zero. Both means use all 24 questions.

### Results at k = 3

| Query → corpus | BM25 hits | BM25 MRR | MiniLM hits | MiniLM MRR |
| --- | ---: | ---: | ---: | ---: |
| Spanish → Spanish | 19/24 | 0.7431 | 23/24 | 0.8403 |
| English → English | 21/24 | 0.8333 | 24/24 | 1.0000 |
| Spanish → English | 1/24 | 0.0417 | 22/24 | 0.8333 |
| English → Spanish | 1/24 | 0.0417 | 24/24 | 0.9514 |

**What the aggregate hides.** On Spanish Q01, asking when money will be back in a bank account puts the refund policy first with MiniLM and third with BM25. On Q15, about an out-of-stock size, BM25 ranks the source first and MiniLM ranks it third. On Q09, a customer entered the wrong street and the order has shipped. Document D04 is ninth with MiniLM and fifteenth with BM25. A generator receiving three passages would lack the intended source. A useful next test would compare clarifying questions with a hybrid retrieval strategy on fresh, independently labeled cases.

**Limits.** This is a small authored diagnostic. It measures retrieval only. It cannot establish answer accuracy, production quality, statistical significance or business impact. The cross-language results illustrate a lexical baseline without translation. A stronger baseline could include language detection, translation or stemming. No customer data was used.

### Reproduce

From the repository root, `node research/report.mjs` prints all combinations at k = 1, 3 and 5 using the same scoring code as the site. `python3 examples.py` independently recomputes the Spanish semantic metrics. Neither needs third-party libraries.

For optional CPU re-encoding, use an isolated Python environment. The [pinned packages](requirements.txt) record the environment used for the experiment. The model requires a separate download on the first run.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r research/requirements.txt
python research/encode.py --output /tmp/portfolio-cosines.json
python research/compare.py /tmp/portfolio-cosines.json
```

With a cached model, add `--offline` to the encoding command. The comparison checks the corpus checksum, model revision and matrix dimensions before allowing small CPU rounding differences.

## Clustering

The [interactive implementation](../docs/js/clustering.mjs) generates 48 fictional companies from seed 381. Three groups of revenue and margin profiles are deliberately embedded in the generator. The example tests sensitivity to distance and scaling. It cannot be used to infer the structure of the real S&P 500.

The algorithm starts at the first observation and adds the point furthest from its nearest existing center. It alternates Euclidean assignment and mean updates until assignments are stable. The implementation rejects empty groups and fails after 100 iterations. A single initialization does not guarantee a global optimum.

For the standardized view, each column is centered and divided by its population standard deviation. Constant features become zero. The [silhouette coefficient](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.silhouette_score.html) compares the mean distance within a point’s cluster to its nearest other cluster. A singleton gets zero.

| k | Standardized | Original units |
| ---: | ---: | ---: |
| 2 | 0.394928 | 0.627855 |
| 3 | 0.558337 | 0.448227 |
| 4 | 0.456974 | 0.606886 |
| 5 | 0.410198 | 0.536713 |

Within the standardized view, k = 3 has the highest mean silhouette of the four settings. In original units, revenue dominates the distance and two groups separate more easily. Changing the metric changes what counts as similar. The higher raw value alone does not establish a better business segmentation.

With the optional environment active, run `python research/check_clusters.py`. The [check](check_clusters.py) takes the browser implementation’s labels, independently scales the original data and recomputes each silhouette with scikit-learn. It checks distances and scores, not whether another initialization would produce the same labels.

## Engineering decisions

| Demo | Invariant | Check |
| --- | --- | --- |
| Campaign | A single main title comes first. Each heading needs a paragraph. Every product must exist and appear once. | [The sample brief](brief.txt) uses `#` for a title, `##` for a section, `>` for copy and `@` for a product. Python and JavaScript produce equivalent XML trees. Unknown references return no XML. |
| Sales CRM | A retry must not create a second message. A later message from the same person reopens review. | SQLite enforces uniqueness on channel and event ID. A conflicting event rolls back the batch. Contacts are grouped by channel and sender ID. The sample assumes arrival order. [Implementation](../inbox.py) |
| Booking CRM | Count a minute at most once per chair and shift. | Clip appointments, then compare each interval with the largest previous end using a [SQLite window frame](https://www.sqlite.org/windowfunctions.html). The same 16 possible booking subsets are checked in SQL and JavaScript against a minute grid. [SQL](../occupancy.sql) |
| Interview tool | An answer needs concrete evidence. | Three authored questions point to a relevant demo and its implementation. The [full Spanish app](https://github.com/hugosanchezcarmona1-ops/donde-lo-demuestras) compares skills locally. |

## Building and checking the site

The website is served from [docs](../docs). The Python scripts generate static HTML and vector illustrations. Interactive logic is split into plain JavaScript modules. The generated HTML stays in Git so the hosting service needs no package installation.

```sh
python3 site/art.py
python3 site/build.py
python3 -m unittest
node --test tests/*.test.mjs
python3 -m http.server 8000 --directory docs --bind 127.0.0.1
```

The optional interface tests use Playwright and axe-core. Run the following in a development checkout. The tests intercept requests locally and exercise both languages, filters, editable inputs, downloads and mobile layouts. The browser tests do not require a separate server.

```sh
npm install --no-save --package-lock=false playwright axe-core
npx playwright install chromium webkit
node tests/browser.cjs --axe
node tests/browser.cjs --webkit
node site/banner.cjs
```

`WIDTHS=320,390,768,1024,1280` overrides viewport widths. `--live` checks the deployed site. Automated accessibility checks cover a subset of possible issues.

Typography is served locally. [Manrope](../docs/assets/fonts/manrope-OFL.txt) and [IBM Plex Mono](../docs/assets/fonts/plex-OFL.txt) are distributed under their respective SIL Open Font Licenses.
