import unittest
from unittest.mock import patch
import evaluate as e


class TestExperiment(unittest.TestCase):
    def test_examples(self):
        for split, expected in [("dev", 6), ("test", 24)]:
            data = list(e.cases(split))
            self.assertEqual(len(data), expected)
            self.assertEqual(len({x["chat"] for x in data}), expected)
            for x, y in zip(data[::2], data[1::2]):
                self.assertEqual(x["pair"], y["pair"])
                self.assertEqual(x["chat"].splitlines()[:-1], y["chat"].splitlines()[:-1])
                self.assertNotEqual(x["expected"], y["expected"])
            for x in data:
                self.assertIn(x["expected"], e.CLOCK.findall(x["chat"]) + ["NONE"])

    def test_dinner(self):
        a,b = list(e.cases("dev"))[:2]
        self.assertEqual((a["expected"], b["expected"]), ("19:00", "20:00"))
        self.assertEqual(e.evaluate("dev")[0]["answer"], "20:00")

    def test_splits(self):
        self.assertFalse({x["event"] for x in e.cases("dev")} &
                         {x["event"] for x in e.cases("test")})

    def test_mock_model(self):
        with patch("evaluate.request_model", return_value="not sure") as m:
            rows = e.evaluate("dev", "dummy")
            self.assertEqual(m.call_count, 12)
            self.assertEqual(sum(r["bad_format"] for r in rows), 12)
            self.assertNotIn(e.GUIDE, rows[1]["prompt"])
            self.assertIn(e.GUIDE, rows[2]["prompt"])


class ExpandedDataset(unittest.TestCase):
    def test_expanded(self):
        chats, events = set(), set()
        for split, count in [('dev', 24), ('test', 96)]:
            data = list(e.cases(split, 'v2'))
            original = list(e.cases(split))
            self.assertEqual(data, original + list(e.cases(split, 'new')))
            self.assertEqual(len(data), count)
            self.assertEqual(sum(r['expected'] == 'NONE' for r in data), count // 3)
            for a, b in zip(data[::2], data[1::2]):
                self.assertEqual(a['pair'], b['pair'])
                self.assertNotIn(a['event'], events)
                events.add(a['event'])
                self.assertEqual(a['chat'].splitlines()[:-1], b['chat'].splitlines()[:-1])
                self.assertNotEqual(a['expected'], b['expected'])
                for row in (a, b):
                    self.assertNotIn(row['chat'], chats)
                    chats.add(row['chat'])
                    self.assertIn(row['expected'], e.CLOCK.findall(row['chat']) + ['NONE'])

    def test_new_only(self):
        self.assertEqual(len(e.evaluate('test', dataset='new')), 72)
        self.assertEqual(len(e.evaluate('dev', dataset='new')), 18)
