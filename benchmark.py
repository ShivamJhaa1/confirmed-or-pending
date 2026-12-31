"""Measure warm, sequential requests. Alternate which prompt goes first."""
import json
import sys
import time
import urllib.request
from pathlib import Path
from evaluate import cases, prompt, request_model


def get(path):
    with urllib.request.urlopen("http://127.0.0.1:11434/api/" + path, timeout=30) as r:
        return json.load(r)


def run(model):
    details = next(m for m in get("tags")["models"] if m["name"] == model)
    meta = dict(model=model, digest=details["digest"], version=get("version")["version"],
                quantization=details["details"]["quantization_level"])
    print("META6", json.dumps(meta))
    request_model(model, "Reply with OK.")
    results = []
    for i, case in enumerate(cases("test", "v2")):
        for guided in ([False, True] if i % 4 in (0, 3) else [True, False]):
            msg = prompt(case["event"], case["chat"], guided)
            start = time.perf_counter()
            answer = request_model(model, msg)
            ms = round((time.perf_counter() - start) * 1000, 1)
            row = [case["pair"], case["variant"], "guided" if guided else "plain", answer, ms]
            results.append(row)
            print("ROW6", json.dumps(row), flush=True)
    Path(model.split(":")[0] + "-run.json").write_text(
        json.dumps(dict(**meta, rows=results), indent=2), encoding="utf-8")


if __name__ == "__main__":
    run(sys.argv[1])
