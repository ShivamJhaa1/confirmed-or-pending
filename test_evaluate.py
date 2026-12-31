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
