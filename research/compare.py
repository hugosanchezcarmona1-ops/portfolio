"""Check regenerated MiniLM scores against the public fixture."""

import argparse
import json
import math
from pathlib import Path


def compare(candidate):
    reference = json.loads(
        (
            Path(__file__).resolve().parents[1] / "docs" / "data" / "cosines.json"
        ).read_text()
    )
    for key in ("model", "revision", "sha256", "dimensions"):
        if candidate[key] != reference[key]:
            raise ValueError(f"Different {key}")
    if candidate["scores"].keys() != reference["scores"].keys():
        raise ValueError("Missing or extra language matrix")
    largest = 0.0
    for direction, matrix in reference["scores"].items():
        actual = candidate["scores"][direction]
        if len(actual) != len(matrix):
            raise ValueError("Question count differs")
        for a, b in zip(actual, matrix):
            if len(a) != len(b):
                raise ValueError("Document count differs")
            for x, y in zip(a, b):
                if not math.isclose(x, y, abs_tol=1e-5):
                    raise ValueError(f"Unexpected score in {direction}")
                largest = max(largest, abs(x - y))
    return largest


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("candidate", type=Path)
    args = parser.parse_args()
    print(
        "Maximum absolute difference:", compare(json.loads(args.candidate.read_text()))
    )
