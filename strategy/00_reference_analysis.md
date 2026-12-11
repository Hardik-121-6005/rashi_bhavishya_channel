# राशि-भविष्य series: reference analysis and feasibility

> **Decided 2026-12-11:** this is a **separate channel**, not a Kathagyan series. Where this doc says "Kathagyan" (§2–4), read "this channel". The rules that apply now are in `../STANDARDS.md`; the look is in `03_channel_style.md`.

Reference: Instagram @rashidecoded ("Rashi Decoded"), reel DgxTI72Tqay, posted 2026-12-10.
Analysed 2026-12-11. The reel was downloaded to scratch, the audio transcribed with Whisper, and a frame taken every 3 s.

## 1 · What the reel is

- **Topic:** कुंभ राशि only. "शनि मार्गी" (Saturn turning direct) tomorrow, 11 Dec, 6:30 AM.
- **Length:** 77 s, 1088×1936.
- **Results:** 53,481 likes and 807 comments in about a day.
- **Account model:** one transit, one rashi, one reel. Each event is clearly made 12 times, once per rashi. Every caption says "Check the Link in Bio to Get Your 2027 Report", so it is a funnel for a paid report.

### Script, beat by beat (transcript)

| Time | Beat | Line |
|---|---|---|
| 0–8 s | Hook: name the viewer, give a deadline | "कुंभ राशि वालों, बस एक रात और, कल सुबह साढ़े छह बजे, शनि सीधे हो रहे हैं" |
| 8–12 s | The question | "तो आपकी साढ़ेसाती में अब राहत है या परीक्षा? आज साफ़ जवाब सुनिए" |
| 12–20 s | Rare-event proof (a number) | "137 दिन की उल्टी चाल के बाद… अपने ही नक्षत्र उत्तरा भाद्रपद में… ऐसा 30 साल बाद" |
| 20–29 s | Your chart | "साढ़ेसाती का आख़िरी चरण… शनि आपके दूसरे भाव में: धन, वाणी, परिवार" |
| 29–40 s | The verdict, named for the past | "फ़ैसला: राहत, पर साढ़ेसाती जारी… जुलाई से पैसा आकर भी टिक नहीं रहा था, घर में बातें चुभ रही थीं… कल से बचत फिर जुड़ने लगेगी" |
| 40–48 s | Manage expectations | "मुड़ने के बाद शनि कुछ हफ़्ते बहुत धीमे… असर धीरे-धीरे खुलेगा" |
| 48–58 s | The next date | "आख़िरी चरण 3 जून 2027 तक… उस दिन पहली राहत" |
| 58–67 s | One action step, on one date | "तब तक उधार देने से बचिए… पहला शनिवार 12 दिसंबर… बचत की एक रकम तय करके अलग रखिए" |
| 67–77 s | Funnel and comments | "2027 का पूरा वर्षफल, लिंक बायो में… कमेंट में लिखिए: राहत या परीक्षा" |

### Look

- Near-black green background with stars and a soft gold glow.
- One hero object, a photoreal gold Saturn with rings.
- Clean serif Devanagari titles with a thin gold rule.
- Word-by-word subtitles at the bottom, one phrase at a time, the current word bright.
- **Data scenes:**
  - a big number ("80" counting up to "137" days) over a horizontal timeline, with a Saturn token moving left then right (उलटी चाल, then सीधी चाल)
  - a North-Indian kundli chart with कुंभ marked and Saturn in the 2nd house
  - silhouettes of a family under a light beam
  - a 2026→2027 timeline with "3 जून"
  - a December calendar with "12" highlighted
  - a mock profile card ("बायो में लिंक")
- Slow camera pushes; nothing is ever busy. The calm, premium look is a big part of why it feels trustworthy.

### Why it gets shared (what to copy)

1. **The viewer's identity is the hook.** "कुंभ राशि वालों" sorts 1 in 12 viewers and makes them feel addressed. Viewers of other rashis share it to a family member who is कुंभ. That person-to-person forward is the share engine.
2. **A real deadline.** "कल सुबह 6:30" means the reel expires, so people watch now and forward now.
3. **Specific numbers that can be checked** (137 days, 30 years, 3 June 2027) make it feel accurate.
4. **The past described back to them** ("जुलाई से पैसा टिक नहीं रहा था") gives a "how did they know" feeling. This is the most "personal" beat.
5. **One small action with a date** (12 December: put savings aside) is useful, can be saved, and makes people feel calm.
6. **Relief-or-test framing.** Tension, then a balanced verdict. No doom.

## 2 · Feasibility for Kathagyan

| Part | Can we do it? | How |
|---|---|---|
| Look (dark, gold Saturn, kundli, timeline, calendar) | Yes | CanvasTour engine: a new dark-gold theme, Saturn as a drawn planet with rings, kundli/timeline/calendar as shapes. Same pipeline as the 004–014 boards. |
| Voice | Yes | hi_katha_normal with R9 pacing. Their voice is a calm male narrator, close to ours. |
| Subtitles | Their reel has burned subtitles | Our canvas rule is no burned subtitles. Their word-by-word captions do help on mute. **Owner to decide** (see §4). |
| Dates and positions | Yes, to the minute | Swiss Ephemeris (sidereal, Lahiri), cross-checked with Drik Panchang. tools/scripts/rashi_transits.py and rashi_saturn_ingress.py (venv tools/astro_venv). Checked: Shani margi 11 Dec 2026 05:59 (Drik 05:00); Shani → मेष 3 Jun 2027 05:28 (Drik 06:23); → मीन 20 Oct 2027; → मेष 23 Feb 2028. Validated on known past dates (कर्क 6 Sep 2004, कन्या 10 Sep 2009, तुला 15 Nov 2011). |
| Results ("what happens to you") | Yes, with a rule | Predictions are not facts. Every result line is taken from a classical gochar text, quoted and cited, and spoken as "शास्त्र कहते हैं / मान्यता है". Sources read on wisdomlib: Brihat Samhita ch. 104 (Varahamihira) and Phaladeepika ch. 26 (Mantreswara). Both agree: Saturn is good in the 3rd, 6th and 11th from the Moon; Jupiter in the 2nd, 5th, 7th, 9th and 11th. |
| "Personal past" beat (जुलाई से पैसा…) | Only partly | That line is invented copywriting: no text says money stopped in July. We say only what the texts say about the house, plus "अगर ऐसा लगा हो…", never a claim about the viewer's past. |
| 12 versions per event | Yes, cheap after the first | One make_canvas.py with RASHI as a parameter. Only the house number, the text lines and the dates change. The voice is ≈ 25 lines per rashi. |
| Funnel (paid report) | No | We have no report. Our CTA: Share to the family member of that rashi, Save, Subscribe. Never ask for comments (our rule; theirs asks for comments). |
| Timeliness | Needs a calendar | Shoot from transits_2026-12_to_2027.txt; publish 3–10 days before each event. Events 2 days away (Guru वक्री, 13 Dec) are too close. |

**Verdict: feasible, with three changes.**
1. Classical source lines instead of invented "your past" lines.
2. A share-to-that-person CTA instead of a comment bait.
3. Every series is 12 reels, published in rashi order over 1–2 days, or "your rashi" pinned in a playlist.

### Risks
- **Channel fit:** Kathagyan is katha. Astrology predictions bring a new audience and a different trust contract. The devotional framing (शनि देव, शास्त्र, उपाय through bhakti) fits. Paid-report or "guaranteed" language does not. Never say "होगा ही", only "शास्त्र कहते हैं / मान्यता है".
- **Fear:** sade sati content can frighten. Always pair a hard house with what helps (उपाय from tradition, practical steps) and the end date.
- **Platform:** no medical, legal or financial promises (no "loan will clear", "disease will go").

## 3 · Kathagyan format spec (राशि-भविष्य)

- **Length:** 60–80 s portrait, R9 pacing, Mahabharat or a new calm "jyotish" music loop at −19 LUFS.
- **Beats:**
  1. Hook with rashi name and date, then the question.
  2. The event, with one checkable number.
  3. Your house, on a kundli with that rashi in the lagna.
  4. What the shastra says, two quoted lines with the book name on screen.
  5. The turn, or the next date.
  6. One step: practical and devotional, said as मान्यता.
  7. "जिस ___ राशि वाले को ये जानना चाहिए, उसे भेजिए."
- **Board:**
  - dark sky with gold ("jyotish" theme)
  - a drawn planet with rings or a glow
  - a North-Indian kundli with the house lit
  - a timeline with the dates
  - a calendar for the action day
  - book cards for the quotes
- **Fact sheet per video:** the ephemeris output, the Drik cross-check and the classical quotes (verse number + URL).

## 4 · Open questions for the owner

1. Post these on **Kathagyan** (same audience, a new series) or on a **separate channel**? The default here is Kathagyan, as a series named "राशि-भविष्य".
2. **Subtitles:** the reference uses word-by-word subtitles. The canvas rule is none. A trial of one reel with them is the default proposal.
3. **12 reels per event,** or start with the 4–6 rashis most affected by each event (e.g. Shani → मेष touches मीन, मेष, वृषभ, कुंभ, मकर, कन्या, सिंह, धनु)?
