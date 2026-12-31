"""Recompute the benchmark from the saved model outputs without Ollama."""
import json
from statistics import median
from pathlib import Path
from evaluate import cases, CLOCK

ROOT = Path(__file__).parent
MODELS = ['qwen2.5:1.5b', 'llama3.2:3b', 'gemma2:2b']


def compare():
    full = list(cases('test', 'v2'))
    new = list(cases('test', 'new'))
    metrics = []
    for model in MODELS:
        path = ROOT / 'results' / (model.split(':')[0] + '-run.json')
        record = json.loads(path.read_text(encoding='utf8'))
        assert record['model'] == model
        data = {(p, v, mode): (answer, ms) for p, v, mode, answer, ms in record['rows']}
        assert len(data) == len(record['rows']) == 192
        for mode in ('plain', 'guided'):
            for group, batch in [('full', full), ('new', new)]:
                outputs = [data[c['pair'], c['variant'], mode] for c in batch]
                answers, times = zip(*outputs)
                assert min(times) > 0
                expected = [c['expected'] for c in batch]
                hits = [a == y for a, y in zip(answers, expected)]
                pairs = sum(a and b for a,b in zip(hits[::2], hits[1::2]))
                none = sum(a == y == 'NONE' for a,y in zip(answers, expected))
                missed = sum(a == 'NONE' and y != 'NONE' for a,y in zip(answers, expected))
                invalid = sum(a != 'NONE' and CLOCK.fullmatch(a) is None for a in answers)
                metrics.append(dict(model=model, mode=mode, group=group, correct=sum(hits),
                                    total=len(batch), pairs=pairs, none=none, missed=missed,
                                    invalid=invalid, ms=round(median(times), 1)))
    return metrics


if __name__ == '__main__':
    for row in compare():
        print(*row.values())
