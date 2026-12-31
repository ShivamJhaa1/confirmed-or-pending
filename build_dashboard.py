"""Bundle only the fictional test data and recorded predictions for offline use."""
import json
from pathlib import Path
from analyze_errors import audit

def bundle():
    chats = {}
    for r in audit():
        key = str(r['pair']) + r['variant']
        item = chats.setdefault(key, dict(id=key, new=r['pair']>15, event=r['event'],
            chat=r['chat'], expected=r['expected'], predictions=[]))
        item['predictions'].append([r['model'], r['mode'], r['raw'], r['kind']])
    for file in sorted(Path('results').glob('*-run.json')):
        record = json.loads(file.read_text())
        for p,v,mode,answer,ms in record['rows']:
            pred, = [a for a in chats[str(p)+v]['predictions'] if a[:2]==[record['model'],mode]]
            assert pred[2]==answer
            pred.append(ms)
    return list(chats.values())

if __name__ == '__main__':
    Path('dist/trials.js').write_text('const trials = '+json.dumps(bundle(),ensure_ascii=False)+'\n',encoding='utf8')
