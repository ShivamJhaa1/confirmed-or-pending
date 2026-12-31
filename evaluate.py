"""Small paired test for fictional group chats. No third-party Python packages."""
import argparse
import csv
import json
from pathlib import Path
import re
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parent
CLOCK = re.compile(r"\b(?:[01]\d|2[0-3]):[0-5]\d\b")
GUIDE = ("Keep an existing confirmation until it is explicitly changed or cancelled. "
         "A preference, request, offer or unrelated arrival time cannot confirm a change. "
         "Return NONE if no confirmed time remains.")


def cases(split, dataset="v1"):
    filename = "pairs.json" if dataset == "v1" else "pairs-v2.json"
    pairs = json.loads((ROOT / filename).read_text(encoding="utf-8"))
    for i, (group, event, prefix, a, b) in enumerate(pairs, start=1):
        if dataset == "new" and i <= 15:
            continue
        if group != split:
            continue
        for variant, (ending, expected) in zip("AB", [a, b]):
            chat = "\n".join(prefix + [ending])
            yield dict(pair=i, variant=variant, event=event, chat=chat, expected=expected)


def prompt(event, chat, guided=False):
    guide = GUIDE if guided else ""
    return (f"Read this fictional chat about {event.lower()}.\n{chat}\n\n"
            f"What time is currently confirmed for the event? {guide}\n"
            "Return only one HH:MM time on a 24-hour clock or NONE.")


def request_model(model, message):
    payload = {"model": model, "prompt": message, "stream": False,
               "options": {"temperature": 0, "num_predict": 32}}
    request = urllib.request.Request("http://127.0.0.1:11434/api/generate",
                                     data=json.dumps(payload).encode(),
                                     headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=180) as response:
        return json.load(response)["response"].strip()


def evaluate(split, model=None, dataset="v1"):
    rows = []
    batch = list(cases(split, dataset))
    for index, case in enumerate(batch, 1):
        times = CLOCK.findall(case["chat"])
        guesses = [("last mention", times[-1] if times else "NONE", "")]
        if model:
            print(f"[{index}/{len(batch)}] {case['event']} ({case['variant']})", flush=True)
            for setting in ("plain", "guided"):
                msg = prompt(case["event"], case["chat"], setting == "guided")
                guesses.append((setting, request_model(model, msg), msg))
        for mode, answer, msg in guesses:
            valid = answer == "NONE" or bool(CLOCK.fullmatch(answer))
            rows.append(dict(**case, mode=mode, model=model if msg else "rule",
                             answer=answer, correct=int(answer == case["expected"]),
                             bad_format=int(not valid), prompt=msg))
    return rows


def summary(rows):
    for method in dict.fromkeys(r["mode"] for r in rows):
        items = [r for r in rows if r["mode"] == method]
        pairs = {}
        for r in items:
            pairs.setdefault(r["pair"], []).append(r["correct"])
        both = sum(len(v) == 2 and all(v) for v in pairs.values())
        hits = sum(r["correct"] for r in items)
        bad = sum(r["bad_format"] for r in items)
        false_times = sum(r["expected"] == "NONE" and CLOCK.fullmatch(r["answer"]) is not None
                          for r in items)
        print(f"{method}: {hits}/{len(items)} chats, {both}/{len(pairs)} complete pairs, "
              f"{bad} invalid responses, {false_times} false times on unconfirmed cases")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--split", choices=["dev", "test"], default="dev")
    parser.add_argument("--model", help="Installed local Ollama tag. Omit to run only the rule.")
    parser.add_argument("--dataset", choices=["v1", "v2", "new"], default="v1",
                        help="Original demo, complete expansion, or added pairs only.")
    args = parser.parse_args()
    try:
        rows = evaluate(args.split, args.model, args.dataset)
    except (urllib.error.URLError, TimeoutError, KeyError) as err:
        raise SystemExit(f"Local model request failed ({err}). Check Ollama and its model tag.") from err
    summary(rows)
    dest = ROOT / ("comparison" if args.model else "baseline")
    if args.dataset != "v1":
        dest = dest.with_name(dest.name + "-" + args.dataset)
    path = dest.with_name(dest.name + "-" + args.split + ".csv")
    with path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=rows[0].keys(), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print("Saved", path.name)


if __name__ == "__main__":
    main()
