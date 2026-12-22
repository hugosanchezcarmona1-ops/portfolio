"""Check the browser's eight silhouette scores independently with scikit-learn."""

import json
import subprocess
from pathlib import Path

from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

EXPORT = """
import {cluster,companies} from './docs/js/clustering.mjs';
const points=companies().map(({revenue,margin})=>[revenue,margin]);
const runs=[true,false].flatMap(scale=>[2,3,4,5].map(k=>({scale,k,...cluster(points,k,scale)})));
console.log(JSON.stringify({points,runs}));
"""


def main():
    dataset = json.loads(
        subprocess.check_output(
            ["node", "--input-type=module", "-e", EXPORT],
            cwd=Path(__file__).resolve().parents[1],
        )
    )
    print("scaled,k,browser,scikit_learn")
    for run in dataset["runs"]:
        points = dataset["points"]
        if run["scale"]:
            points = StandardScaler().fit_transform(points)
        reference = silhouette_score(points, run["labels"])
        print(f"{run['scale']},{run['k']},{run['silhouette']:.6f},{reference:.6f}")
        if abs(run["silhouette"] - reference) > 1e-10:
            raise ValueError("Silhouette mismatch")


if __name__ == "__main__":
    main()
