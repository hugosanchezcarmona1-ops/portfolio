"""Recreate cosine scores. Only the authored fixture is passed to the encoder."""

import argparse
import hashlib
import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "docs" / "data"
MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
REVISION = "e8f8c211226b894fcb81acc59f3b34ba3efd5f42"


def encode(*, offline=False):
    from sentence_transformers import SentenceTransformer

    raw = (DATA / "library.json").read_bytes()
    dataset = json.loads(raw)
    model = SentenceTransformer(
        MODEL, revision=REVISION, device="cpu", local_files_only=offline
    )
    result = {
        "model": MODEL,
        "revision": REVISION,
        "sha256": hashlib.sha256(raw).hexdigest(),
        "dimensions": model.get_embedding_dimension(),
        "scores": {},
    }
    languages = ["es", "en"]

    def vectors(rows, start):
        return {
            lang: model.encode(
                [row[start + i] for row in rows], normalize_embeddings=True
            )
            for i, lang in enumerate(languages)
        }

    # Titles, expected IDs and document IDs are excluded from inference.
    questions = vectors(dataset["queries"], 2)
    documents = vectors(dataset["documents"], 3)
    for source in languages:
        for target in languages:
            matrix = questions[source] @ documents[target].T
            result["scores"][source + "-" + target] = [
                [round(float(score), 6) for score in row] for row in matrix
            ]
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--offline", action="store_true", help="Only use the local model cache"
    )
    parser.add_argument("--output", type=Path, default=DATA / "cosines.json")
    args = parser.parse_args()
    args.output.write_text(
        json.dumps(encode(offline=args.offline), separators=(",", ":")) + "\n"
    )
