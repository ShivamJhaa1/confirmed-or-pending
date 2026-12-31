import json
import unittest
from pathlib import Path
from score_models import compare
from evaluate import cases


class Comparison(unittest.TestCase):
    def test_published_scores(self):
        rows = compare()
        self.assertEqual(len(rows), 12)
        app = Path('dist/app.js').read_text(encoding='utf8')
        saved, _ = json.JSONDecoder().raw_decode(app.split('const measurements = ')[1])
        self.assertEqual(saved, rows)
        for r in rows:
            self.assertLessEqual(2*r['pairs'], r['correct'])
            self.assertLessEqual(r['correct'], r['total'] - r['invalid'])
            self.assertLessEqual(r['none'], 32 if r['group'] == 'full' else 28)

    def test_no_missing_or_duplicate_predictions(self):
        keys = {(c['pair'], c['variant'], mode)
                for c in cases('test', 'v2') for mode in ('plain', 'guided')}
        files = list(Path('results').glob('*-run.json'))
        self.assertEqual(len(files), 3)
        for file in files:
            rows = json.loads(file.read_text(encoding='utf8'))['rows']
            self.assertEqual(len(rows), 192)
            self.assertEqual({tuple(row[:3]) for row in rows}, keys)
