"""Re-score the recorded Qwen outputs using the same evaluator as a live run."""
import json
from unittest.mock import patch
import evaluate as e


def replay():
    raw = (e.ROOT / 'dist' / 'qwen.js').read_text(encoding='utf-8')
    data = json.loads(raw.removeprefix('const benchmark = '))
    assert len(data['answers']) == 48
    with patch('evaluate.request_model', side_effect=data['answers']):
        rows = e.evaluate('test', data['model'])
    e.summary(rows)
    for plain, guided in zip(rows[1::3], rows[2::3]):
        if plain['answer'] != guided['answer']:
            print(plain['event'], plain['variant'], 'expected', plain['expected'],
                  'plain', repr(plain['answer']), 'guided', repr(guided['answer']))


if __name__ == '__main__':
    replay()
