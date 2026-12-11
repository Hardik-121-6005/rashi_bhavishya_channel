# Script and voice rules (all Hindi devotional videos)

These apply to map videos, katha Reels and any Hindi devotional script, and every new script must pass them.
They come from the owner's review of Idea_002 (12 ज्योतिर्लिंग) and Idea_006 (बर्बरीक) on 2026-12-08.

The check is automatic. `tools/scripts/lint_katha_script.py` runs inside `make_voiceover_v2.py` and stops the voice run
on any ERROR before the voice is generated. To check a script by hand:

    python3 -I tools/scripts/lint_katha_script.py videos/<…>/script.json

## 1 · The mistakes (what went wrong and why)

| # | Mistake | Where | Why it happened |
|---|---|---|---|
| 1 | The video **opened with "कथा है,"**, an attribution with nothing before it, so it sounds strange as a first line | Idea_002 intro; Idea_006 "कथा कहती है," | I put the accuracy marker first and the hook second |
| 2 | **"कथा है," / "कहते हैं," / "मान्यता है,"** + comma, instead of a full clause. The voice says "katha hai" as its own sentence, stops, then starts a new one | 14 lines in Idea_002, 2 in Idea_001, 1 in Idea_006 | I wrote the marker as a tag, not as Hindi grammar ("कथा है **कि** …") |
| 3 | **"चलिए" glued to the end of the previous sentence** ("…बारह ज्योतिर्लिंग। चलिए, नक्शे पर…") | Idea_002 intro | One line = one take. The engine squeezes any pause *inside* a line to ≤ 0.4 s, so the transition ran on |
| 4 | **No feeling (bhaav)**: 0 "?", 0 "!", 0 "…" in all three scripts; 54–64 % of lines in mood "narrate"; the same 0.45 s pause after every line | Idea_001, 002, 006 | I wrote the information, not the performance. Whisper checks *words*, not *feeling*, so nothing caught it |
| 5 | **Dialogue glued to "बोले,"** ("कृष्ण ब्राह्मण बनकर आए, बोले, एक बाण से…") | Idea_006 | Speech was not its own line, so it had no mood of its own |

**Keep (the owner liked it):** a *different* story opener at each place (कथा है कि, कहते हैं कि, मान्यता है कि…). That variety stays, written as full clauses and rotated.

## 2 · Rules

**R1 · Open on the hook, never on an attribution.** The first line is a question, a surprising fact or a picture.
Move the attribution into the second line.

**R2 · An attribution is a full clause with "कि", and no comma straight after it.**
`कथा है कि दक्ष के श्राप से…` ✓ · `कथा है, दक्ष के श्राप से…` ✗

Opener bank (rotate; never the same one in two stops in a row):
कथा है कि · कहते हैं कि · मान्यता है कि · पुराणों में आता है कि · शिव पुराण कहता है कि · लोक मान्यता है कि ·
भक्त मानते हैं कि · कहा जाता है कि. Facts with a date or a record need no opener ("1951 में ये मंदिर फिर बना").

**R3 · Transitions open their own line.** "चलिए / आइए / अब चलते हैं" start a new line. The line before it gets a long
`"pause"` (≈ 0.8–0.9 s), so the transition joins the sentence *after* it, not the one before.

**R4 · Each stop has an emotional arc, not one flat mood.** At most 40 % of lines may be "narrate".
- arrive (narrate / warm) → wonder (surprise / suspense / dramatic) → land (warm / reflect)
- the moods the engine knows: narrate, warm, soft, suspense, dramatic, surprise, humor, tense, heroic, reflect, cta, recite

**R5 · Punctuation is an acting direction.**
- `?` on real questions: the hook, and the turn ("पर क्यों?").
- `!` on the wonder line of each story ("…और बाण, सीधे कृष्ण के पैर पर जाकर रुका!").
- `…` is spoken as a comma **unless** the mood is soft, suspense, reflect or recite (voice_engine.py turns it into a comma otherwise).
- For a held beat in any mood use `" // "` inside the line: `ये मंदिर कई बार तोड़ा गया, // पर हर बार फिर खड़ा हुआ!`
- Commas only where a storyteller breathes.

**R6 · Vary the pauses.** Use ≈ 0.3 s inside a flowing story, ≈ 0.6 s after a reveal, ≈ 0.9 s before a transition
or a new place. Do not give every line the same value.

**R7 · Dialogue on its own line**, with its own mood: `कृष्ण ब्राह्मण बनकर आए, और बोले,` / `"एक बाण से, इस पीपल के सारे पत्ते भेदकर दिखाओ!"` (dramatic).

**R8 · Read the script aloud once as a kathavachak before the voice run.** Wherever you would naturally pause, ask, or raise your voice, mark it (line break, `?`, `!`, ` // `, mood).

**R9 · Give every new stage room to breathe** (owner feedback 2026-12-10, Idea_007 short: "the script feels cut, and each
new stage starts at a very quick speed, so it is not heard clearly"). This applies to every canvas, board, map, tree and
wheel video, long and short.
- **Pace:** `"speed": 0.98`, not 1.055. Shorts too: a slower, clear katha beats fitting more words.
- **Stage gap:** `"gap_before": 1.5` for each new stage (camera move, new board, new place). The camera travels about 1.2 s,
  and that travel must happen in silence, with the music filling it. 0.5 s was too short: the voice began while the
  board was still moving, so the viewer was watching instead of listening and missed the first words.
- **Stage label first:** start each stage with a short line of its own, with mood suspense and pause ≈ 0.5
  ("पहला धागा।", "तीसरा धागा, // सबसे भारी।", "और चौथा धागा, // युद्ध के बाद।"). The ear gets a cue before the facts.
- **One idea per line.** Never pack three clauses into one line with ` // `. Split them into lines that each have their own
  pause and mood. ` // ` is for one held beat inside a sentence.
- **Beat:** `"beat": 0.55` (the default 0.45 felt clipped), and `"lead_in_sec": 0.5`.
- **Music** for Mahabharat topics: `mahabharat_theme_loop.mp3`, lufs −19, duck medium, release 350.

**R10 · Steady music, never ducked** (owner 2026-12-11: "keep the stable same low music sound… don't change the sound, it looks weird").
- Script key: `"music": {"file": "…", "lufs": -24, "duck": "none"}`. The music sits at one fixed low level for the whole video.
- `duck: "none"` in make_voiceover_v2.py: no sidechain ducking, and no dynamic loudnorm on the final mix (single-pass loudnorm
  lifted the music in every pause). The mix is measured once and one fixed gain brings it to −16 LUFS; a limiter only catches peaks.
- The old `duck: light/medium/strong` values stay in the tool for old scripts only. Every new script uses `"none"`.

## 3 · Before → after (from the real scripts)

**Idea_002 intro**

| Before | After |
|---|---|
| कथा है, ब्रह्मा और विष्णु के सामने, शिव एक अनंत ज्योति बनकर प्रकट हुए। *(suspense)* | भारत में बारह जगह, शिव स्वयं ज्योति बनकर प्रकट हुए। जानते हैं, कहाँ-कहाँ? *(suspense, pause 0.6)* |
| | शिव पुराण में कथा है कि ब्रह्मा और विष्णु के सामने, शिव एक अनंत ज्योति स्तंभ बनकर प्रकट हुए! *(surprise, pause 0.5)* |
| उसी ज्योति के बारह धाम हैं, बारह ज्योतिर्लिंग। चलिए, नक्शे पर सबके दर्शन करें। *(warm)* | उसी ज्योति के, धरती पर बारह धाम हैं, बारह ज्योतिर्लिंग। *(warm, pause 0.9)* |
| | चलिए, नक्शे पर बारहों के दर्शन करते हैं। *(warm)* |

**Idea_002 Somnath**

| Before | After |
|---|---|
| कथा है, दक्ष के श्राप से मुक्ति के लिए, चंद्रदेव ने यहाँ शिव की आराधना की। *(narrate)* | कथा है कि दक्ष के श्राप से मुक्ति के लिए, चंद्रदेव ने यहीं शिव की आराधना की। *(warm, pause 0.4)* |
| ये मंदिर कई बार तोड़ा गया, और हर बार फिर से बना। *(dramatic)* | ये मंदिर कई बार तोड़ा गया, // पर हर बार, फिर खड़ा हुआ! *(dramatic, pause 0.9)* |

**Idea_006 hook**

| Before | After |
|---|---|
| कथा कहती है, एक योद्धा, महाभारत का युद्ध अकेले खत्म कर सकता था। *(narrate)* | एक योद्धा, जो अकेले पूरा महाभारत खत्म कर सकता था! *(dramatic, pause 0.4)* |
| पर वो युद्ध में, लड़ा ही नहीं। *(suspense)* | पर वो युद्ध में लड़ा ही नहीं। // क्यों? *(suspense, pause 0.6)* |

## 4 · Checklist before every voice run

1. Lint: 0 errors. Read every WARN and fix it unless there is a reason.
2. The first line is a hook, and it contains a `?` or a surprise.
3. Every place or story has at least one non-narrate line, and the story has at least one `!`.
4. Each transition is on its own line, after a long pause.
5. No two stops in a row use the same opener.
6. Read the script aloud once (R8).
7. After the voice: Whisper checks the words only. If a script uses new punctuation or a mood for the first time,
   make a 3–4 line sample and let the owner hear it before the full run (OmniVoice's reaction to `?` and `!` has not been
   ear-tested yet).
