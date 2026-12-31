import json
import unittest
from collections import Counter
from analyze_errors import audit, classify, ROOT
from score_models import compare


class ErrorAudit(unittest.TestCase):
    def test_categories(self):
        for raw, expected, kind in [
            ('14:00.', '14:00', 'Format only'), ('11:00:00', '11:00', 'Format only'),
            ('B12', '08:45', 'Unparsed'), ('11:00.', 'NONE', 'False confirmation'),
            ('NONE', '11:00', 'Missed plan'), ('12:00', '11:00', 'Wrong time'),
            ('NONE', 'NONE', 'Correct')]:
            self.assertEqual(classify(raw, expected), kind)

    def test_audit_matches_benchmark(self):
        rows = audit()
        self.assertEqual(len(rows), 576)
        data = json.loads((ROOT/'dist'/'audit.js').read_text(encoding='utf8')
                          .removeprefix('const errorData = '))
        self.assertEqual(data['errors'], [{k:v for k,v in r.items() if k != 'chat'}
                                          for r in rows if r['kind'] != 'Correct'])
        self.assertEqual(len(data['errors']), 208)
        for score in compare():
            if score['group'] != 'full':
                continue
            batch = [r for r in rows if r['model']==score['model'] and r['mode']==score['mode']]
            self.assertEqual(Counter(r['context'] for r in batch),
                             {'Confirmed':64, 'Cancelled':12, 'Pending':20})
            self.assertEqual(sum(r['kind']=='Correct' for r in batch),score['correct'])
