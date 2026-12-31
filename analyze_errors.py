"""Audit the recorded responses. Original exact-match scores stay unchanged."""
import json
from collections import Counter
from pathlib import Path
from evaluate import CLOCK, cases
from score_models import MODELS

ROOT = Path(__file__).parent
# Cases where the final message actively removes a previously confirmed plan.
CANCELLED = {8, 13, 25, 29, 33, 39, 41, 44, 51, 53, 58, 60}
# Focused examples requiring distinction between two different events or people.
DISTRACTORS = {11, 12, 13, 26, 28, 29, 33, 40, 49, 52, 53, 54}
KINDS = ['Correct', 'Format only', 'False confirmation', 'Missed plan',
         'Wrong time', 'Unparsed']


def classify(raw, expected):
    if raw == expected:
        return 'Correct'
    if raw == 'NONE':
        return 'Missed plan'
    value = raw.removesuffix('.').removeprefix('The currently confirmed time for the event is ')
    if len(value) == 8 and value.endswith(':00'):
        value = value[:5]
    if not CLOCK.fullmatch(value):
        return 'Unparsed'
    if value == expected:
        return 'Format only'
    return 'False confirmation' if expected == 'NONE' else 'Wrong time'


def audit():
    chats = {(c['pair'], c['variant']): c for c in cases('test', 'v2')}
    records = []
    for model in MODELS:
        path = ROOT / 'results' / (model.split(':')[0] + '-run.json')
        for p, v, mode, raw, _ in json.loads(path.read_text(encoding='utf8'))['rows']:
            case = chats[p, v]
            y = case['expected']
            context = 'Confirmed'
            if y == 'NONE':
                context = 'Cancelled' if p in CANCELLED else 'Pending'
            records.append(dict(**case, model=model, mode=mode, raw=raw,
                                context=context, distractor=p in DISTRACTORS,
                                kind=classify(raw, y)))
    return records


if __name__ == '__main__':
    rows = audit()
    for model in MODELS:
        prev = {}
        for mode in ('plain', 'guided'):
            batch = [r for r in rows if r['model']==model and r['mode']==mode]
            counts = Counter(r['kind'] for r in batch)
            hits = {(r['pair'], r['variant']): r['kind']=='Correct' for r in batch}
            print(model, mode, [counts[k] for k in KINDS],
                  [sum(r['kind']=='Correct' for r in batch if r['context']==g)
                   for g in ('Cancelled','Pending')],
                  sum(r['kind']=='Correct' and r['distractor'] for r in batch))
            if prev:
                print('Fixed', sum(hits[k] and not prev[k] for k in hits),
                      'Lost', sum(prev[k] and not hits[k] for k in hits))
            prev = hits
    errors = [{k:v for k,v in r.items() if k != 'chat'} for r in rows if r['kind']!='Correct']
    bundle = dict(errors=errors, chats={str(r['pair'])+r['variant']:r['chat'] for r in rows})
    (ROOT/'dist'/'audit.js').write_text('const errorData = '+json.dumps(bundle,ensure_ascii=False)+'\n',encoding='utf8')
