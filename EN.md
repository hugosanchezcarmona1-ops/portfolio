[![Hugo Sánchez Carmona · Data, software and applied AI · Open six interactive demos](docs/assets/cover-en.png)](https://hugosanchezcarmona1-ops.github.io/portfolio/en/)

**[Explore the live portfolio ↗](https://hugosanchezcarmona1-ops.github.io/portfolio/en/)** &nbsp; · &nbsp; [Español](README.md) &nbsp; · &nbsp; [LinkedIn](https://www.linkedin.com/in/hugosanchezcarmona/)

I’m **Hugo Sánchez Carmona**. At L’Oréal, I developed tools for e-commerce content. My other projects span customer operations, data analysis and semantic search. Try six engineering decisions in your browser without creating an account.

## Choose a path

[![Software · FASART](docs/assets/fasart.svg)](https://hugosanchezcarmona1-ops.github.io/portfolio/en/fasart/) | [![Data · INVESTORIA](docs/assets/investoria.svg)](https://hugosanchezcarmona1-ops.github.io/portfolio/en/investoria/) | [![AI · 3D Library](docs/assets/biblioteca.svg)](https://hugosanchezcarmona1-ops.github.io/portfolio/en/biblioteca/)
:-- | :-- | :--
**[Software Engineer](https://hugosanchezcarmona1-ops.github.io/portfolio/en/?area=software#projects)** | **[Data Analyst](https://hugosanchezcarmona1-ops.github.io/portfolio/en/?area=data#projects)** | **[AI Specialist](https://hugosanchezcarmona1-ops.github.io/portfolio/en/?area=ai#projects)**
Edit a brief, trigger an error and inspect what blocks the export. | Change feature scaling and watch 48 companies regroup. | Compare two search methods and inspect a question both miss.

## Six projects to test

| Project | Try this | Source |
| --- | --- | --- |
| [FASART · L’Oréal](https://hugosanchezcarmona1-ops.github.io/portfolio/en/fasart/) | Turn a brief into a page preview and XML. Enter `P99` to see an unknown product block the export. | [Python](campaign.py) · [JavaScript](docs/js/catalog.mjs) |
| [INVESTORIA 2.0](https://hugosanchezcarmona1-ops.github.io/portfolio/en/investoria/) | Vary the number of groups, compare a company to its centroid and export a CSV. | [K-means](docs/js/clustering.mjs) · [Independent check](research/check_clusters.py) |
| [3D Library](https://hugosanchezcarmona1-ops.github.io/portfolio/en/biblioteca/) | Compare BM25 with MiniLM in Spanish and English. Inspect query 09 to see why retrieval can miss a necessary source. | [Encoder](research/encode.py) · [Evaluation](docs/js/retrieval.mjs) |
| [Digital Future IA Hub](https://hugosanchezcarmona1-ops.github.io/portfolio/en/hub/) | Process six events including a retry and a follow-up. Five unique messages produce four contact records. | [SQLite](inbox.py) · [Rules](docs/js/inbox.mjs) |
| [Booking CRM](https://hugosanchezcarmona1-ops.github.io/portfolio/en/agenda/) | Reconcile 130 booked minutes to 105 occupied minutes and locate a free slot from 10:15 to 10:30. | [SQL](occupancy.sql) · [Intervals](docs/js/capacity.mjs) |
| [Where’s the evidence?](https://hugosanchezcarmona1-ops.github.io/portfolio/en/entrevista/) | Select a role and check an interview answer against the actual implementation. | [Original Spanish app](https://github.com/hugosanchezcarmona1-ops/donde-lo-demuestras) |

The demos use fictional records. Professional and academic case studies are independent recreations. The sample XML uses a fictional schema without internal templates or a Salesforce connection. Figures on this page refer to the examples and do not measure business outcomes.

## One result and its limit

On 24 Spanish queries against Spanish passages, **MiniLM placed the correct source in the top three 23 times, compared with 19 for BM25**. Both missed a question about a street address after dispatch. [Inspect questions, results and methodology](research/README.md).

More public work includes the [3D library source](https://github.com/hugosanchezcarmona1-ops/biblioteca-3d-rag), [CSV catalog validator](https://github.com/hugosanchezcarmona1-ops/digitalfutureia-control-catalogos) and [Spanish interview app](https://hugosanchezcarmona1-ops.github.io/donde-lo-demuestras/).

## Run locally

Use Python 3.9+, SQLite 3.25+ and Node.js 20+. The core tests require no third-party packages.

```sh
python3 -m unittest
node --test tests/*.test.mjs
python3 campaign.py research/brief.txt --lang es
python3 inbox.py
python3 examples.py
node research/report.mjs
python3 -m http.server 8000 --directory docs --bind 127.0.0.1
```

Open [the English site locally](http://127.0.0.1:8000/en/). The [technical guide](research/README.md) covers reproducing model scores, regenerating the site and running interface checks.
