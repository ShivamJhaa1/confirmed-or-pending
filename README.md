# Confirmed or Pending?

[Try the live demo](https://seven-or-eight-shivam.dreamyquail133.chatgpt.site)

[Why the models got 208 answers wrong](ERROR_ANALYSIS.md) · [Browse individual errors](https://seven-or-eight-shivam.dreamyquail133.chatgpt.site/#errors)

A restaurant booked your table for 19:00. Two friends suggest 20:00. Someone says “I’ll call them.” Which time goes on your calendar?

Change the last message and see whether the prediction changes with it. You can also enter a fictional chat in the browser. The demo processes it locally.

## [Predict a new conversation](https://seven-or-eight-shivam.dreamyquail133.chatgpt.site/#try)

Try this fictional exchange, then change the final line to “They switched us to 8 pm.”

> Ben · Table booked for 7 pm  
> Jo · What about 8 pm?  
> Ben · I will ask.

The browser normalizes times, then fits a small three-class logistic regression to hand-written examples in [live.js](dist/live.js). Each line keeps the current plan, selects the latest candidate time or clears the plan. Expand the decision trace to see these updates. The original last-time and nearest-wording baselines remain available. Run `node test-live.cjs` to check representative inputs.

The optional [Qwen2.5 0.5B Instruct](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct) path uses Transformers.js 3.7.2 in a worker. Choose **Load Qwen**, then **Ask Qwen**. The first run downloads roughly 512 MB plus runtime files from Hugging Face and jsDelivr. A compatible desktop browser and enough memory are required. The instant predictor works independently. Serve the files over HTTPS or localhost for the worker.

Neither live model is the 1.5B Qwen benchmark. The scores below describe the recorded experiments only. Type fictional English messages about one event, using one line per message. Multiple events, ambiguous replies and negation can cause mistakes. The app does not save or submit the chat to a prediction server.

## Explore the dashboard

[Play five chats](https://seven-or-eight-shivam.dreamyquail133.chatgpt.site/#challenge) · [Compare models](https://seven-or-eight-shivam.dreamyquail133.chatgpt.site/#results) · [Download CSV or JSON](https://seven-or-eight-shivam.dreamyquail133.chatgpt.site/#download)

Each round draws five different scenarios and compares your exact answers with the three recorded guided responses. A short round is for practice. The research scores use the full test set or its 72 newer chats.

The confusion matrices separate time, NONE and invalid outputs. A time can be well formatted but wrong. Use exact accuracy to check the time itself. Downloads include all 576 records regardless of the selected subset. Raw answers have surrounding whitespace stripped by the evaluator.

Run `python build_dashboard.py` from the repository root to regenerate the browser data and `python -m unittest` to verify it. Open `dist/index.html` locally without a server.

## Three models, 576 predictions

[GitHub run](https://github.com/ShivamJhaa1/confirmed-or-pending/actions/runs/52985432548) · [Raw answers and timings](results) · [Scoring code](score_models.py)

Each model saw the same 96 test conversations twice. The guided prompt adds a reminder to keep existing plans until explicitly changed or cancelled. Both prompts require an exact 24-hour time or NONE. Extra text counts as an error. Each pair requires two correct answers.

### All test chats

| Model | Prompt | Correct / 96 | Accuracy | Pairs / 48 | Correct NONE / 32 | False NONE / 64 | Invalid | Median ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| qwen2.5:1.5b | plain | 53 | 55.2% | 5 | 0 | 0 | 0 | 527.6 |
| qwen2.5:1.5b | guided | 57 | 59.4% | 9 | 0 | 0 | 0 | 697.0 |
| llama3.2:3b | plain | 47 | 49.0% | 13 | 17 | 2 | 27 | 1182.0 |
| llama3.2:3b | guided | 64 | 66.7% | 24 | 27 | 9 | 12 | 1882.7 |
| gemma2:2b | plain | 71 | 74.0% | 26 | 24 | 7 | 4 | 1754.8 |
| gemma2:2b | guided | 76 | 79.2% | 29 | 26 | 2 | 2 | 2127.2 |

### New chats only

| Model | Prompt | Correct / 72 | Accuracy | Pairs / 36 | Correct NONE / 28 | False NONE / 44 | Invalid | Median ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| qwen2.5:1.5b | plain | 38 | 52.8% | 2 | 0 | 0 | 0 | 533.5 |
| qwen2.5:1.5b | guided | 40 | 55.6% | 4 | 0 | 0 | 0 | 693.0 |
| llama3.2:3b | plain | 38 | 52.8% | 12 | 14 | 1 | 16 | 1179.8 |
| llama3.2:3b | guided | 48 | 66.7% | 18 | 23 | 6 | 8 | 1870.8 |
| gemma2:2b | plain | 50 | 69.4% | 17 | 21 | 6 | 3 | 1752.3 |
| gemma2:2b | guided | 57 | 79.2% | 22 | 23 | 1 | 1 | 2120.3 |

The 72 new chats are part of the full 96. Each model ran on a separate GitHub CPU runner with one warm-up, temperature 0 and a 32-token limit. Prompt order alternated across examples. Median wall time includes local HTTP and prompt processing. Hardware, caching and output length can affect it. This is a single run on synthetic messages.

Run `python score_models.py` to verify the tables offline. Each stored row contains the pair number in pairs-v2.json (one-based), variant, prompt type, trimmed answer and milliseconds. To repeat inference, use **Actions → Three-model comparison → Run workflow**, or pull each model with Ollama and run `python benchmark.py llama3.2:3b` with each tag in turn. Put the three resulting JSON files in a separate checkout's results folder to rescore.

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

The last-time rule scored **43/96** overall and **33/72** on new test chats. It never got both endings of a pair right (0/48 overall and 0/36 new). The original quiz, Windows shortcut, Qwen workflow and default CLI still reproduce the original experiment. The Qwen results below apply only to that original test.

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
