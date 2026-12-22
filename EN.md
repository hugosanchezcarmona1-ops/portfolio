# Hugo Sánchez Carmona

[Español](README.md) · [Try a live app](https://hugosanchezcarmona1-ops.github.io/donde-lo-demuestras/) · [Tests](test_examples.py)

I build tools for e-commerce teams and work with operational data, document retrieval and machine learning. Below are three engineering decisions you can inspect in code. The examples use synthetic data and were written specifically for this portfolio.

## Data Analyst · Measuring capacity

**Booking CRM pilot.** A barber has two hours available. A booking starts before opening, a shorter booking sits inside another, and a third overlaps. Adding durations overstates demand. My [SQLite example](occupancy.sql) clips each booking to the shift and tracks the latest end time across all preceding rows. This preserves the outer booking even when a nested one ends early.

Chair A is booked for 105 of 120 minutes (87.5%). Chair B has only a cancellation. Keeping that row in the report makes the remaining two hours visible to the team.

**INVESTORIA 2.0.** This academic Python and Streamlit dashboard lets users explore S&P 500 company histories, inspect historical supervised learning results with macroeconomic indicators and compare descriptive clusters. The dashboard reads saved model outputs so readers can explore them without retraining. It makes no live forecasts.

## Junior Software Engineer · Protecting catalog edits

**FASART at L’Oréal.** I developed a Python and Streamlit tool to turn content briefs into XML for Salesforce Commerce Cloud. Related product-page SEO work involved distinguishing product attributes from reusable content components. Editing a shared component can affect several pages.

The independent [XML preview](examples.py) checks for a unique product identifier and an exact match against the reviewed title. A stale title or duplicate identifier stops the change. The XML is illustrative. For a runnable catalog workflow, see my [CSV validator with sample files and tests](https://github.com/hugosanchezcarmona1-ops/digitalfutureia-control-catalogos).

**Digital Future IA Hub.** This CRM brings inbound conversations, contact records and follow-up dates together. Keyword rules help route enquiries. Pricing discussions require human review. The channel, stage and next action give another team member enough context to pick up the conversation.

## AI Specialist · Evaluating retrieval

**[3D document library with RAG](https://github.com/hugosanchezcarmona1-ops/biblioteca-3d-rag).** The application combines visual document browsing with semantic search and summary export using FastAPI, ChromaDB and Sentence Transformers.

Before tuning a generated answer, I would check whether retrieval found the right source. In my [evaluation example](examples.py), the expected documents for three queries rank first, second and third. With a cutoff of two, recall is 2/3 and mean reciprocal rank is (1 + 0.5 + 0)/3 = 0.5. These are illustrative rankings, not benchmarks for the live system.

**[Interview preparation app](https://hugosanchezcarmona1-ops.github.io/donde-lo-demuestras/).** The Spanish-language app compares a CV with a job posting and turns skill claims into interview questions. Choose **Probar con un ejemplo ficticio** to try it without uploading personal data. [Source and offline version](https://github.com/hugosanchezcarmona1-ops/donde-lo-demuestras).

## Run locally

Python 3.9+ with SQLite 3.25+. No third-party packages required.

```sh
python3 examples.py
python3 -m unittest -v
```

Private projects are described at a functional level. Their source code, records and credentials remain private.
