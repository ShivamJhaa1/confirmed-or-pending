# Confirmed or Pending?

[Try the live demo](https://seven-or-eight-shivam.dreamyquail133.chatgpt.site)

A restaurant booked your table for 19:00. Two friends suggest 20:00. Someone says “I’ll call them.” Which time goes on your calendar?

Change the last message and see whether the prediction changes with it. You can also enter a fictional chat in the browser. The demo processes it locally.

## Expanded dataset · 120 conversations

[Explore the 60 pairs](pairs-v2.json). The first 15 pairs preserve the original experiment. Another 45 cover football, group trips, university deadlines, dining, dates and appointments. Each pair shares a chat history. Only the final message changes, and it must change the answer.

| Split | Chats | Confirmed time | NONE | New chats |
| --- | ---: | ---: | ---: | ---: |
| Development | 24 | 16 | 8 | 18 |
| Test | 96 | 64 | 32 | 72 |

Both endings stay in the same split. Use development examples to refine prompts. For the next comparison, freeze the prompt first and report the 72 new test chats separately because the original results have already informed the project. The new subset overlaps with the full dataset. Never add their scores together.

Each record contains the split, event, shared messages and two [last message, correct answer] lists. Keep an existing time until a definite change or cancellation. A proposal, waitlist or unrelated arrival time cannot establish a booking. Use NONE for cancellations without replacement or plans still under discussion.

These fictional English examples were written with AI assistance. They use 24-hour times. Automated checks cover uniqueness, pair integrity, label format and split counts. Independent human annotation is still pending. The selected share of unconfirmed cases is a design choice and says nothing about how common they are in real conversations.

### Run the expanded evaluation

```powershell
python -m unittest -v
python evaluate.py --dataset v2 --split test
python evaluate.py --dataset new --split test
python evaluate.py --dataset v2 --split dev --model qwen2.5:1.5b
python evaluate.py --dataset new --split test --model qwen2.5:1.5b
```

The first three commands work offline with Python alone. The final two require Ollama and the model described below. Each chat gets a plain and guided prompt. To score all 96 test chats, change `new` to `v2` in the last command. Each dataset and split has its own output filename.

The last-time rule scored **43/96** overall and **33/72** on new test chats. It never got both endings of a pair right (0/48 overall and 0/36 new). The website, Windows shortcut, GitHub workflow and default CLI still reproduce the original experiment. The Qwen results below apply only to that original test.

## Original benchmark · What happened in 24 chats?

| Method | Correct chats | Both endings correct |
| --- | ---: | ---: |
| Pick the last time mentioned | 10/24 | 0/12 |
| Match the closest wording | 9/24 | 1/12 |
| Qwen2.5 1.5B, plain prompt | 15/24 | 3/12 |
| Qwen2.5 1.5B, guided prompt | 17/24 | 5/12 |

[Recorded run](https://github.com/ShivamJhaa1/confirmed-or-pending/actions/runs/52979272186) · [Raw test predictions](dist/qwen.js) · [Prompts](evaluate.py)

The reminder changed two answers. Both improved. In one chat the client **agreed to the extension**, so the deadline moved to 18:30. When the client only **agreed to discuss the extension**, it stayed at 16:30. The plain prompt returned 16:30 for both. The guided prompt got both right.

The biggest failure was knowing when to say NONE. Both prompts gave a time in all four unconfirmed chats, including a cancelled flat viewing. This small, deliberately difficult sample cannot establish general performance.

The simple rule missed at least one ending of every pair. A request to change a reservation and a confirmation can mention exactly the same times.

The nearest-neighbor classifier compares word sets in the last message using cosine similarity. For each pair it excludes both endings and uses the other 28 examples. Its closest match suggests a time by order of appearance, or no booking. The site shows every prediction, including errors. These hand-written cases are too few to estimate real-world accuracy.

## Run locally

Open `dist/index.html` in a browser. Run `node test-demo.cjs` to check the data and all four scores. The optional Python experiment below tests a local language model separately. Run `python check_results.py` to re-score the saved responses offline. The answers alternate plain and guided for each test chat in file order. The model digest and runtime version are included in the saved file.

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

Invalid formatting counts as incorrect. The program reports it separately. The test set is deliberately challenging. These counts describe the supplied fictional cases. They cannot establish how well any messaging app or assistant performs in everyday use. The original run used Ollama 0.40.26, Q4_K_M, temperature 0 and a limit of 32 generated tokens.

## Research and contribution

The paired design adapts the idea behind [Gardner et al., Evaluating Models’ Local Decision Boundaries via Contrast Sets](https://aclanthology.org/2020.findings-emnlp.117/). See also [decision detection in multi-party dialogue](https://aclanthology.org/D09-1118/) and the [Ollama generate reference](https://docs.ollama.com/api/generate).

ChatGPT assisted with the fictional examples, implementation, testing and documentation.

## Repeat the Qwen run on Windows

Install Python 3.12 and [Ollama for Windows](https://ollama.com/download/windows). Open Ollama, download and extract this repository, then double-click `run-qwen.cmd`. The launcher downloads the model if missing, checks the examples, and runs 12 practice and 48 test requests. Keep the window open until the test summary appears. The two CSVs stay on your machine.

Start with the cinema example in `comparison-test.csv`. Read the two endings, cover the expected answer and make your own prediction. Then compare the plain and guided responses. Which words did the model need to notice?

To repeat the experiment on GitHub, use **Actions → Qwen paired benchmark → Run workflow**. The job runs on a standard Linux runner with read-only repository access. Download the CSV artifact within seven days. Only include fictional data, as this repository and its workflow logs are public.
