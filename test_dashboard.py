import json
import unittest
from pathlib import Path
from build_dashboard import bundle
from score_models import compare
from statistics import median


class Dashboard(unittest.TestCase):
    def test_dashboard_records(self):
        data = json.loads(Path('dist/trials.js').read_text(encoding='utf8')
                          .removeprefix('const trials = '))
        self.assertEqual(data, bundle())
        self.assertEqual(len(data), 96)
        self.assertEqual(sum(len(x['predictions']) for x in data), 576)
        for r in compare():
            predictions = [(c['expected'], a, ms) for c in data
                           if r['group']=='full' or c['new']
                           for m, prompt, a, kind, ms in c['predictions']
                           if m==r['model'] and prompt==r['mode']]
            self.assertEqual(len(predictions), r['total'])
            self.assertEqual(sum(y==a for y,a,_ in predictions), r['correct'])
            self.assertEqual(sum(y==a=='NONE' for y,a,_ in predictions), r['none'])
            self.assertEqual(round(median(ms for _,_,ms in predictions),1), r['ms'])
