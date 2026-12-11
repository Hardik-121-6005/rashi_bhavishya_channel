# 07 · Upload text playbook: YouTube title, description, tags and Instagram caption

Every Kathagyan video (Mahabharat Reels, map yatras, other devotional formats) goes to **YouTube** (`@kathagyan`) and
**Instagram** (`kathagyan.official`). This playbook says how to write the upload text so it is long, rich in keywords and
made to be shared. The text is built by one tool from one file:

```
python3 -I tools/scripts/make_youtube_kit.py videos/<Series>/<Idea_###>/ videos/<Series>/<Idea_###>/youtube_kit.json
→ upload/title.txt · description.txt · tags.txt · subtitles_hi.srt · instagram_caption.txt
```

The tool warns when a limit is broken. Fix every warning before upload.

Reference kits (copy their shape):
- Mahabharat katha Reel: [videos/Mahabharat/Idea_007_ashwatthama_shraap/youtube_kit.json](../../videos/Mahabharat/Idea_007_ashwatthama_shraap/youtube_kit.json)
- Map yatra: [videos/Devotional/Idea_003_shaktipeeth_map/youtube_kit.json](../../videos/Devotional/Idea_003_shaktipeeth_map/youtube_kit.json)

---

## 1. Hard limits (checked by the tool)

| Field | Limit | Why it matters |
|---|---|---|
| YouTube title | ≤ 100 chars; keep the hook in the **first 40–50** (mobile cuts the rest) | Search and click-through |
| YouTube description | ≤ 5000 chars; aim for **3000–4000** | Search reads all of it; the first 2 lines show before "more" |
| YouTube hashtags | ≤ 15 (**more than 15 → YouTube ignores all**); the **first 3** show above the title | Aim for 8–10, main 3 first |
| YouTube tags | ≤ 500 chars; aim for **450–490** | Catches misspellings and English searches |
| Instagram caption | ≤ 2200 chars; aim for **900–1500** | IG search reads caption keywords |
| Instagram hashtags | **max 5** (Instagram limit since Dec 2025) | More than 5 may be blocked |

---

## 2. YouTube title formula

**[Shock / question hook] + [main Hindi keyword] + `|` + [English keyword]**

- Write **5 options** in `titles`. Line 1 is the recommended one.
- At least one title has a **number** (18 महाशक्तिपीठ, 3000 साल).
- At least one is a **question** people actually search (अश्वत्थामा आज भी ज़िंदा है?).
- At most one emoji, and only in a curiosity title (😱).
- The English part matches a real search: `Ashwatthama Story`, `Shakti Peeth`, `Mahabharat Story in Hindi`.
- Never clickbait that the video does not answer. The fact check decides what the title may claim.

Hooks that work for this channel:
- **Hidden fact:** पहला शक्तिपीठ भारत में नहीं है!
- **Still alive / still happening:** …आज भी ज़िंदा है? / …आज भी जलती है
- **Who / why:** कृष्ण ने अश्वत्थामा को श्राप क्यों दिया?
- **Journey with a number:** लंका से कश्मीर तक: 18 महाशक्तिपीठ
- **Cause → effect:** शिव का तांडव और सुदर्शन चक्र: ऐसे बने शक्तिपीठ

---

## 3. YouTube description structure (in this order)

| # | Block | What goes in it |
|---|---|---|
| 1 | **Hook (2 lines)** | The same hook as the title, plus one line saying what the viewer will get. These are the only lines seen before "more" |
| 2 | **📖 पूरी कथा** | The full story in 3–5 short paragraphs, longer than the video. Use the 06 phrasing: "कथा है कि", "मान्यता है कि", "कहते हैं कि" |
| 3 | **🗺️ List** (maps) | Numbered stops with the **current** place names (district, state), as on screen |
| 4 | **❓ आपके सवाल** | 5–7 questions **in the words people type into search** (…कौन था? …कितने हैं? …आज भी जीवित है? …का नया नाम?), each with a 1–3 line answer. This is the strongest search block |
| 5 | **💡 सीख / 🌸 फल** | The lesson or phala-shruti in 2–3 lines |
| 6 | **🔔 Subscribe** | Name the playlist or series (Mahabharat कथा, नक्शे वाली यात्रा) |
| 7 | **🙏 Share line** | `जिसे ये कथा सुननी चाहिए, उसे भेजिए 🙏` |
| 8 | **AI line** | `इस वीडियो की आवाज़ और चित्र AI की मदद से बनाए गए हैं (AI narration)।` (required) |
| 9 | **📚 Sources** (`description_outro`) | Texts used and a note where versions differ; map and music credits |
| 10 | **English keyword line** | 10–15 English / Hinglish search phrases, joined with ` · ` |
| 11 | **Hashtags** | Added by the tool from `hashtags`: main Hindi, main English, series, then wider ones; `#Kathagyan` last |

Rules:
- **Never ask viewers to comment.** No "comment करें", no "कमेंट में लिखें". Share, Save, Subscribe and Follow are fine.
- A folk belief stays phrased as a belief (कहते हैं कि / मान्यता है कि / भक्त मानते हैं कि), the same as in the voice.
- Respect the fact check's sensitive points. For example, Shaktipeeth body parts are named only where the video names
  them, and Sharada Peeth gets no country.
- Every FAQ answer must be in the fact check or in research.md. Do not add new claims just for the description.

---

## 4. YouTube tags

Fill to 450–490 chars with:
1. Main Hindi keywords (अश्वत्थामा, शक्तिपीठ, महाभारत).
2. Hindi question searches (अश्वत्थामा कौन था, शक्तिपीठ कहाँ हैं, 51 शक्तिपीठ).
3. English and Hinglish searches (ashwatthama real story, shakti peeth names, shakti peeth in sri lanka).
4. Related names that appear in the video (कृष्ण, कामाख्या, ज्वाला देवी).
5. Season words when they fit (navratri, mahashivratri).
6. `kathagyan`.

---

## 5. Instagram caption formula

```
[Hook line + 1–2 emoji]                         ← same hook as the YouTube title
[1 line: what this Reel shows]

[Short story: 3–4 lines]

[📍 list (maps) or ✨ 1–2 surprising facts]

[Lesson / blessing line] जय माता दी 🙏 / जय श्री कृष्ण 🙏

[Keyword line, Hinglish/English, joined with " | "]   ← IG search reads this

📌 Save करें, …
🙏 जिसे ये कथा सुननी चाहिए, उसे भेजिए।
➕ ऐसी ही कथाओं के लिए follow करें @kathagyan.official

(आवाज़ और चित्र AI की मदद से बनाए गए हैं)

#5 #hashtags #only
```

- **Exactly 5 hashtags:** 2 topic tags (Hindi + English), 1–2 series or deity tags (#mahabharat, #jaimatadi), and
  `#sanatandharma`. Lowercase English, no stuffing.
- Say the main name in the **first line** and in the **keyword line**.
- **Turn on the AI label toggle** when posting. The caption line alone is not enough (see [05](05_instagram_growth_monetization.md)).
- Pick **Add topics → Religion / Spirituality** when the share screen offers it.
- Never ask for comments (same rule as YouTube).

---

## 6. `youtube_kit.json` fields

```json
{
 "titles": ["recommended", "option 2", "…5 options"],
 "description_intro": "hook → 📖 story → list → ❓ FAQ → 💡 lesson → 🔔 subscribe → 🙏 share → AI line",
 "description_outro": "📚 sources + credits\n\nEnglish keyword line",
 "hashtags": ["#मुख्य", "#Main", "#Series", "… ≤ 15, aim 8–10"],
 "tags": ["…fill to 450–490 chars"],
 "chapters": {},
 "instagram": {
  "caption": "caption text without hashtags",
  "hashtags": ["#topic", "#विषय", "#series", "#deity", "#sanatandharma"]
 }
}
```

The tool writes `description = description_intro + description_outro + credits + hashtags` and
`instagram_caption.txt = caption + the 5 hashtags`.

---

## 7. Checklist before upload

- [ ] 5 titles; the recommended one has its hook in the first 45 chars and a Hindi and English keyword
- [ ] Description 3000–4000 chars with the FAQ block; no comment request; AI line present
- [ ] 8–10 hashtags, main 3 first, ≤ 15
- [ ] Tags 450–490 chars
- [ ] IG caption with keyword line and 5 hashtags; AI toggle on when posting
- [ ] Every claim is backed by fact_check.md
- [ ] Tool ran with no WARNING
