# Avakav · Persian call review

**[Try the demo in English](https://masoud1369-commits.github.io/avakav/#en)** · [فارسی](README.fa.md) · [Mobile view](screens/mobile.png)

A caller paid for a data plan. It hasn’t started yet. Should they pay again?

Listen at **00:16**. The agent answers the question, but does the closing line at **00:23** recap the outcome? I built Avakav so a reviewer can go straight from a mark to the words behind it.

[![Avakav: English transcript, Persian audio and four editable review criteria](screens/english.png)](https://masoud1369-commits.github.io/avakav/#en)

### Change one decision

1. Click the time next to **Closing recap** and listen to the last line. Change **Missed** to **Met** and the score moves from 85 to 100.
2. Set **Correct advice** to **Unknown**. There’s no policy in front of you, so an answer that sounds reasonable might still need checking. Coverage drops to 65% and the score disappears.
3. Choose **Reset** to restore the original marks. Switch languages at any time to compare the Persian transcript with the English translation.

### How it works

Each criterion links to a line, and each line has a start time. The player uses that same time to highlight the current speaker and seek to the evidence.

```mermaid
flowchart LR
  Mark[Review criterion] --> Line[Transcript line]
  Line --> Time[Start time]
  Time --> Audio[Persian audio]
  Audio --> Highlight[Highlight current line]
  Mark --> Coverage[Coverage check]
  Coverage --> Result[Score or hold]
```

The four weights are 25, 35, 25 and 15. **Unknown** counts toward applicable weight but not reviewed weight. **N/A** removes a check from both. Once at least 80% of applicable weight has been reviewed, the score is the percentage of reviewed weight marked **Met**.

### About the project

I built the full prototype with React, TypeScript, Python and FastAPI. It includes local Persian speech recognition, speaker separation, reviewer corrections and in-call prompts. This independent browser demo uses a scripted call with synthetic Persian voices and a prepared transcript. It runs without a microphone, sign-in, server or model download.

Download the [ZIP](https://github.com/masoud1369-commits/avakav/archive/refs/heads/main.zip), extract it and open `index.html`. Review edits last until refresh.

Audio: original dialogue synthesized with Piper (Persian voices Amir and Ganji). Typeface: [Vazirmatn](OFL.txt).
