# Confirmed or Pending?

[Try the live demo](https://seven-or-eight-shivam.dreamyquail133.chatgpt.site)

A restaurant booked your table for 19:00. Two friends suggest 20:00. Someone says “I’ll call them.” Which time goes on your calendar?

Change the last message and see whether the prediction changes with it. You can also enter a fictional chat in the browser. The demo processes it locally.

## What happened in 24 chats?

| Method | Correct chats | Both endings correct |
| --- | ---: | ---: |
| Pick the last time mentioned | 10/24 | 0/12 |
| Match the closest wording | 9/24 | 1/12 |

The simple rule got more individual answers right, yet it missed at least one ending of every pair. A request to change a reservation and a confirmation can mention exactly the same times.

The nearest-neighbor classifier compares word sets in the last message using cosine similarity. For each pair it excludes both endings and uses the other 28 examples. Its closest match suggests a time by order of appearance, or no booking. The site shows every prediction, including errors. These hand-written cases are too few to estimate real-world accuracy.

## Run locally

Open `dist/index.html` in a browser. Run `node test-demo.cjs` to check the data and both scores. The optional Python experiment below tests a local language model separately. No LLM results are reported here.

## Run the comparison

From the repository root with Python 3.12. No pip dependencies. The first three commands work offline.

```powershell
python -m unittest -v
python evaluate.py
python evaluate.py --split test
```

With uv, replace python at the start of each command with `uv run --no-project --python 3.12 python`.

For the AI experiment, install [Ollama](https://ollama.com/download/windows), open it and download [Qwen2.5 1.5B](https://ollama.com/library/qwen2.5:1.5b) once. Substitute another local model tag if needed. No messages from real chats are required.

```powershell
ollama pull qwen2.5:1.5b
ollama list
python evaluate.py --model qwen2.5:1.5b
```

This first run uses six development chats. Edit GUIDE in evaluate.py and rerun development if desired. Write down your hypothesis and freeze your prompts before scoring the separate test set.

```powershell
python evaluate.py --model qwen2.5:1.5b --split test
```

Each chat is sent to the local Ollama endpoint twice with temperature zero. Both prompts specify the same HH:MM or NONE answer format. The guided version adds decision rules. Test mode makes 48 local model requests. Record the model ID shown by ollama list, settings, commit and results. The output comparison-test.csv includes raw answers, exact prompts and labels. It is overwritten on the next run of the same split. Inspect it before publishing. The CSV is ignored by Git by default.

## Data and evaluation

pairs.json holds three development pairs and twelve test pairs. Each record contains the split, event, shared messages and two [ending, answer] variants. Each variant changes only the final message. NONE means there is no currently confirmed time. The gold label assumes an existing commitment stands until explicitly changed or cancelled. The correct answer differs between members of each pair.

| Method | Exact time or NONE | Both variants right | Time invented on NONE cases |
| --- | ---: | ---: | ---: |
| Last time mentioned, a text rule | 10/24 | 0/12 | 4/4 |

Invalid formatting counts as incorrect. The program reports it separately. The test set is deliberately challenging. These counts describe the supplied fictional cases. They cannot establish how well any messaging app or assistant performs in everyday use. No model results are claimed by the starter.

## Research and contribution

The paired design adapts the idea behind [Gardner et al., Evaluating Models’ Local Decision Boundaries via Contrast Sets](https://aclanthology.org/2020.findings-emnlp.117/). See also [decision detection in multi-party dialogue](https://aclanthology.org/D09-1118/) and the [Ollama generate reference](https://docs.ollama.com/api/generate).

ChatGPT assisted with the fictional examples, implementation, testing and documentation.
