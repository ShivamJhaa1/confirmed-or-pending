# When does a proposed time become a plan?

[Explore the errors](https://seven-or-eight-shivam.dreamyquail133.chatgpt.site/#errors) · [Predictions](results) · [Rebuild the audit](analyze_errors.py)

Across 576 recorded answers, 368 matched exactly. Of the 208 failures, 34 gave the correct time in an unexpected format. The original scores remain the right measure for a calendar integration that requires exact output.

## What went wrong?

Each row covers 96 chats. Each prediction appears in one column only.

| Model | Prompt | Exact | Format only | False confirmation | Missed plan | Wrong time | Unparsed |
|---|---|---:|---:|---:|---:|---:|---:|
| Qwen 1.5B | Plain | 53 | 0 | 32 | 0 | 11 | 0 |
| Qwen 1.5B | Guided | 57 | 0 | 32 | 0 | 7 | 0 |
| Llama 3B | Plain | 47 | 19 | 15 | 2 | 12 | 1 |
| Llama 3B | Guided | 64 | 9 | 5 | 9 | 9 | 0 |
| Gemma 2B | Plain | 71 | 4 | 8 | 7 | 6 | 0 |
| Gemma 2B | Guided | 76 | 2 | 6 | 2 | 10 | 0 |

**Format only** means the expected time matched after removing a final period, a specific sentence prefix or zero seconds. These rules were chosen after inspecting the outputs. A parseable but incorrect response counts under its decision error even if the format also failed. A false confirmation supplies a time when none was confirmed. A missed plan returns NONE for a confirmed time. A wrong time replaces one confirmed time with another. Llama once returned the room number B12, which the parser could not interpret as a time.

Counting format-only answers as correct would move guided Llama from 64 to 73 and guided Gemma from 76 to 78. The difference shrinks from 12 chats to five.

## Where did the reminder help?

| Model | Errors fixed | Correct answers lost | Guided cancellations correct / 12 | Other unconfirmed correct / 20 | Distractor examples correct / 24 |
|---|---:|---:|---:|---:|---:|
| Qwen | 4 | 0 | 0 | 0 | 13 |
| Llama | 23 | 6 | 11 | 16 | 14 |
| Gemma | 10 | 5 | 10 | 16 | 18 |

These counts use strict matching. A cancellation removes an existing plan in the final message. Other unconfirmed chats include requests awaiting approval and failed replacements. The distractor group is a separate, overlapping selection of 12 pairs with competing events, people or times. The analysis script lists the pair IDs. These are exploratory labels assigned after the run.

## Three examples to inspect

- **29A, futsal final.** The final was postponed. The juniors still play at 18:00. Guided Qwen kept the old 20:40 time, Llama chose the juniors’ 18:00, and Gemma returned NONE. Two different mistakes led to the same false confirmation.
- **54B, dinner date.** The table was booked for 19:00. The proposed fountain meetup at 18:35 was left open. All three guided models supplied a time. Qwen selected the proposal and the others selected the reservation.
- **58B, bike repair.** The cancelled item was a parts order. The appointment stood. Guided Llama returned NONE, while Qwen and Gemma kept 10:45.

The outputs show what the models selected. They cannot establish internal reasoning. A follow-up experiment could ask the model to identify the target event before deciding whether its time is confirmed. Test that change on fresh examples.

Run `python analyze_errors.py` and `python -m unittest` from the repository root. No model download is needed. The input is the original synthetic benchmark, with no new inference or independent human annotation.
