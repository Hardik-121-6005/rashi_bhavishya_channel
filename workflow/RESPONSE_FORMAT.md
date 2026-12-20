# Reply format while making a video (every AI tool: Claude Code, Cursor, Antigravity, Gemini, Codex)

The owner reads progress in several tools; every tool answers in exactly these blocks. Same file in every channel
(master copy: `creator-admin-panel/workflow/RESPONSE_FORMAT.md`; change it there and copy it to every channel).

**Rules**
- Reply **only** with the blocks below. No paragraphs of explanation, no tool output, no file lists, no code. Give details
  only when the owner asks ("why?", "show me").
- Stage and sub-stage IDs and names exactly as in this channel's `workflow/README.md` (S1 … S7, 2a, 2b, 2v …).
- ✅ done · ⏳ working · ◻ not started · ↺ quality check failed, fixing (try n of 3) · ⛔ stuck · ✋ owner decides.
- Times are IST, dates like `22 Dec 13:00`. One video per block.

## 1 · Progress (while working; update or resend it as sub-stages finish)
```
▶ Idea_007 · S2 Script
  ✅ 2a facts · ✅ 2b style · ✅ 2v voice v4 · ⏳ 2c slot · ◻ 2d write · ◻ 2e QC
```
A failed check adds one line: `  ↺ 2e QC 2/3 · hook takes 3 s, rewriting line 1`
Optional sub-stages (like 2n new style) appear only when they run: `✅ 2b style: no fit (art form) · ⏳ 2n new style · ◻ 2d write`
A redo of a made video (workflow/REDO.md) names its path: `▶ Idea_046 · Redo A · S3 Voice` (A = words + voice,
B = full redo); it ends with `✅ Redo A · Idea_046 · S6 replaced · 30 Dec 17:00`.

## 2 · Stage end (then go straight on)
```
✅ S2 Script done · Idea_007 · 22 Dec 13:00 · v4 → S3 Voice
```
Do not ask "continue?" and do not wait: when a stage's checks pass, start the next stage at once and run the video
through S1 → S6 in one go (owner, 2026-12-19). Stop only for ⛔ stuck (§3), or for a video the owner asked to check
(approval is never a default step): that stage end adds what to check and where, then waits for the owner's yes:
```
✋ Approve: audio 1:12 · videos/<Series>/Idea_007/audio_short/voiceover.mp3
```

## 3 · Stuck (the only other stop: at that sub-stage)
```
⛔ Stuck · Idea_007 · S4 Video › 4c stills · the Riverfront painting reads as a flat slide · Need: a living layer (owner OK for a new asset)
```

## 4 · Video done (once, after S6)
```
🎬 Idea_007_slug · <title>
| Stage | Result |
|---|---|
| S1 Topic | <segment / topic in ≤ 8 words> |
| S2 Script | <style> · voice <vN> · "<hook, ≤ 10 words>" |
| S3 Voice | <m:ss> · <voice_id> · QC <score>/5 |
| S4 Video | <look / engine> · QC <score>/5 |
| S5 Package | <MB> MB · cover ✅ · caption ✅ |
| S6 Schedule | IG <date time> · YT <date time or —> · Drive ✅ |
| Share | 📄 Drive doc / 💻 GitHub <link> (only when the video promises one; S2 › 2e) |
Plan ✅ · Creator Studio in sync ✅ · Next: <next ID or "Next up is empty">
```

## 5 · Several videos (batch, or "status?")
```
Idea_007 · S6 ✅ · 22 Dec 13:00
Idea_008 · S3 ✋ waiting (owner asked to hear it)
Idea_009 · S2 ⛔ no 2nd source for the 1930 number
```
