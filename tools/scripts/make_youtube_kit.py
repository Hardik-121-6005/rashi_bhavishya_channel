"""Build the YouTube upload files for a v2 video from script.json + audio/timeline.json.

Usage: python3 -I tools/scripts/make_youtube_kit.py videos/<video>/ <kit.json>

kit.json holds the human-written parts: chapter names per scene, title options, description intro/outro, tags, …
Writes to videos/<video>/upload/:
  subtitles_en.srt   readable subtitles: written spellings (CLAUDE.md, not "Claude dot M D"), short cues, max 2 lines
  chapters.txt       timestamps that split the YouTube progress bar into clickable parts
  description.txt    full description, chapters included (paste as-is)
  tags.txt           comma-separated tags (paste into the Tags box)
  instagram_caption.txt  Reel caption (when kit.json has "instagram": {"caption": "...", "hashtags": [max 5]})
Rules for the text: strategy/inherited_rules/07_upload_text_playbook.md (YouTube ≤ 5000 chars, ≤ 15 hashtags, tags ≤ 500;
Instagram caption ≤ 2200 chars, max 5 hashtags since Dec 2025).
"""
import json, os, re, sys

# Spoken (phonetic) form -> written form. Longest / most specific first.
WRITTEN = [
    # added for video 05 (AI assistant)
    (r"A P I dot dart", "api.dart"), (r"Main dot dart", "main.dart"), (r"A I studio dot google dot com", "aistudio.google.com"),
    (r"S Q L Model", "SQLModel"), (r"fast A P I dev", "fastapi dev"), (r"fast A P I run", "fastapi run"), (r"gen A I", "genai"),
    (r"Open A I", "OpenAI"), (r"slash chat", "/chat"), (r"slash docs", "/docs"), (r"slash health", "/health"), (r"slash memories", "/memories"),
    (r"slash tasks", "/tasks"), (r"pie test", "pytest"), (r"dart define", "--dart-define"), (r"stream equals true", "stream=True"),
    (r"interactions dot create", "interactions.create"), (r"ten dot zero dot two dot two", "10.0.2.2"),
    (r"three point five Flash Lite", "3.5 Flash-Lite"), (r"Four oh one", "401"), (r"Four twenty nine", "429"),
    (r"Add dot env", "Add .env"), (r"git ignore", ".gitignore"),
    # added for video 08 (SaaS)
    (r"Supa base", "Supabase"), (r"Post Pilot", "PostPilot"), (r"dot env dot local", ".env.local"), (r"platform dot claude dot com", "platform.claude.com"),
    (r"proxy dot T S", "proxy.ts"), (r"NEXT underscore PUBLIC", "NEXT_PUBLIC_"), (r"\bJason\b", "JSON"), (r"get claims", "getClaims()"),
    (r"get session", "getSession()"), (r"N P X, create next app at latest", "npx create-next-app@latest"), (r"Stripe listen", "stripe listen"),
    (r"C L I", "CLI"), (r"D N S", "DNS"), (r"M V P", "MVP"), (r"U S card", "US card"),
    # added for video 07 (automation)
    (r"package dot json", "package.json"), (r"dot V S code folder", ".vscode folder"), (r"E S lint", "ESLint"), (r"lint staged", "lint-staged"),
    (r"N P X husky init", "npx husky init"), (r"dot pre commit config", ".pre-commit-config.yaml"), (r"\bpre commit\b", "pre-commit"),
    (r"Post Tool Use", "PostToolUse"), (r"Pre Tool Use", "PreToolUse"), (r"dot claude slash skills", ".claude/skills"), (r"in dot claude\b", "in .claude"),
    (r"slash P R prep", "/pr-prep"), (r"slash hooks", "/hooks"), (r"slash loop", "/loop"), (r"slash schedule", "/schedule"),
    (r"slash install github app", "/install-github-app"), (r"dash dash fix", "--fix"), (r"dash dash comment", "--comment"), (r"dash dash bare", "--bare"),
    (r"\bdash P\b", "-p"), (r"dot github slash workflows", ".github/workflows"), (r"dependabot dot Y M L", "dependabot.yml"),
    (r"anthropics slash claude code action", "anthropics/claude-code-action"), (r"\bat claude\b(?! dot)", "@claude"), (r"v one point three point zero", "v1.3.0"),
    # added for video 03 (Flutter)
    (r"docs dot flutter dot dev", "docs.flutter.dev"), (r"pub dot dev", "pub.dev"), (r"V S Code", "VS Code"), (r"M V V M", "MVVM"),
    (r"S Q F lite", "sqflite"), (r"S Q Lite", "SQLite"), (r"S Q L", "SQL"), (r"F L chart", "fl_chart"), (r"I N T L", "intl"),
    (r"Change Notifier", "ChangeNotifier"), (r"notify listeners", "notifyListeners"), (r"where args", "whereArgs"),
    (r"material U I", "material_ui"), (r"Flutter three fifty", "Flutter 3.50"), (r"flutter build I P A", "flutter build ipa"),
    (r"I P A", "IPA"), (r"[Ff]lutter build app bundle", "flutter build appbundle"), (r"key properties file", "key.properties file"),
    (r"A A B", "AAB"), (r"A P K", "APK"), (r"C S V", "CSV"), (r"\bat sign\b", "@"),
    # added for video 04 (comparison)
    (r"agents dot M D", "AGENTS.md"), (r"dot claude slash skills folder", ".claude/skills folder"), (r"dot cursor folder", ".cursor folder"),
    (r"dot github folder", ".github folder"), (r"slash import", "/import"), (r"\bdash p\b", "-p"), (r"Opus five point five", "Opus 5.5"),
    (r"Pro plus", "Pro+"), (r"November twenty twenty six", "November 2026"), (r"Shift and Tab", "Shift+Tab"),
    # added for video 06 (MCP) and general tech terms: most specific first
    (r"dot cursor slash M C P dot json", ".cursor/mcp.json"), (r"dot M C P dot json", ".mcp.json"),
    (r"claude desktop config dot json", "claude_desktop_config.json"), (r"U V run M C P dev", "uv run mcp dev"),
    (r"claude M C P list", "claude mcp list"), (r"claude M C P remove", "claude mcp remove"), (r"import M C P Server", "import MCPServer"),
    (r"Streamable H T T P", "Streamable HTTP"), (r"H T T P S", "HTTPS"), (r"H T T P", "HTTP"), (r"S T D I O", "stdio"),
    (r"J S O N R P C", "JSON-RPC"), (r"J S O N", "JSON"), (r"Y A M L", "YAML"), (r"U S B C", "USB-C"), (r"U R L", "URL"),
    (r"S D Ks", "SDKs"), (r"S D K", "SDK"), (r"Chat G P T", "ChatGPT"), (r"server dot P Y", "server.py"),
    (r"\bI D\b", "ID"), (r"\bU V\b", "uv"), (r"\bC I\b", "CI"), (r"\bP R\b", "PR"), (r"\bP Rs\b", "PRs"),
    (r"\bS a a S\b", "SaaS"), (r"Next dot J S", "Next.js"), (r"\bL L M\b", "LLM"), (r"\bU I\b", "UI"),
    (r"Claude dot local dot M D", "CLAUDE.local.md"), (r"Claude dot M D", "CLAUDE.md"), (r"skill dot M D", "SKILL.md"),
    (r"claude dot A I slash code", "claude.ai/code"), (r"claude dot A I", "claude.ai"),
    (r"inside dot claude, slash skills", "inside .claude/skills/"), (r"dot claude folder", ".claude folder"),
    (r"settings dot json", "settings.json"), (r"dot env file", ".env file"), (r"Fly dot I O", "Fly.io"),
    (r"N P M create veet", "npm create vite"), (r"N P M run dev", "npm run dev"), (r"N P M", "npm"),
    (r"React, with Veet", "React, with Vite"), (r"\bVeet\b", "Vite"), (r"you-vee-corn", "uvicorn"),
    (r"Fast A P I", "FastAPI"), (r"A P I", "API"),
    (r"G H auth login", "gh auth login"), (r"called G H", "called gh"), (r"\bG H\b", "gh"),
    (r"claude M C P add", "claude mcp add"), (r"slash M C P", "/mcp"), (r"M C P", "MCP"),
    (r"slash code review", "/code-review"), (r"slash security review", "/security-review"), (r"slash new screen", "/new-screen"),
    (r"type, claude", "type claude"),
    (r"\bA I\b", "AI"),  # keep last: after "claude dot A I" and "A P I"
]
SLASH_CMDS = ["rewind", "init", "memory", "help", "clear", "compact", "model", "context", "usage", "doctor", "simplify", "plugin", "ship"]


def written(text):
    for a, b in WRITTEN:
        text = re.sub(a, b, text)
    for c in SLASH_CMDS:
        text = re.sub(rf"\b[Ss]lash {c}\b", f"/{c}", text)
    return text


def ts_srt(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def ts_yt(t):
    t = int(t); h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{h}:{m:02}:{s:02}" if h else f"{m}:{s:02}"


def split_balanced(words, max_chars):
    """Split a word list into the fewest chunks of <= max_chars, balanced in length."""
    text = " ".join(words)
    if len(text) <= max_chars:
        return [text]
    n = -(-len(text) // max_chars)
    target = len(text) / n
    chunks, cur = [], []
    for w in words:
        if cur and len(" ".join(cur + [w])) > target * 1.12 and len(chunks) < n - 1:
            chunks.append(" ".join(cur)); cur = []
        cur.append(w)
    chunks.append(" ".join(cur))
    out = []
    for c in chunks:  # safety: hard-split anything still too long
        out += [c] if len(c) <= max_chars else split_balanced(c.split()[: len(c.split()) // 2], max_chars) + split_balanced(c.split()[len(c.split()) // 2:], max_chars)
    return out


def cues_for(text, max_cue=84):
    # split at sentence ends, then commas, then balanced words
    parts = [p.strip() for p in re.split(r"(?<=[.?!:])\s+", text) if p.strip()]
    cues = []
    for p in parts:
        if len(p) <= max_cue:
            cues.append(p); continue
        buf = ""
        for clause in re.split(r"(?<=,)\s+", p):
            if buf and len(buf) + 1 + len(clause) > max_cue:
                cues.append(buf); buf = clause
            else:
                buf = f"{buf} {clause}".strip()
        if buf:
            cues.append(buf)
    final = []
    for c in cues:
        final += [c] if len(c) <= max_cue else split_balanced(c.split(), max_cue)
    return final


def two_lines(cue, width=42):
    """Wrap a cue onto at most two lines, splitting at the word gap that best balances them."""
    if len(cue) <= width:
        return cue
    w = cue.split()
    best = min(range(1, len(w)), key=lambda k: max(len(" ".join(w[:k])), len(" ".join(w[k:]))))
    return " ".join(w[:best]) + "\n" + " ".join(w[best:])


def write_titles(up, titles):
    """upload/title.txt: line 1 is the title to paste (recommended); other options follow. YouTube limit: 100 chars."""
    titles = [t.strip() for t in titles if t and t.strip()]
    if not titles:
        print("  note: no title found (add \"titles\" to the kit or \"title\" to script.json)")
        return
    for t in titles:
        if len(t) > 100:
            print(f"  WARNING: title is {len(t)} chars (> 100): {t}")
    body = titles[0] + "\n"
    if len(titles) > 1:
        body += "\n# Other options (line 1 above is the recommended one)\n" + "".join(f"{k}. {t}\n" for k, t in enumerate(titles[1:], 2))
    open(os.path.join(up, "title.txt"), "w", encoding="utf-8").write(body)


def main(video_dir, kit_path):
    tl = json.load(open(os.path.join(video_dir, "audio", "timeline.json")))
    kit = json.load(open(kit_path))
    up = os.path.join(video_dir, "upload"); os.makedirs(up, exist_ok=True)

    # ── subtitles ──
    srt, n = [], 0
    for l in tl["lines"]:
        text = written(l["say"])
        cues = cues_for(text)
        total_chars = sum(len(c) for c in cues)
        t = l["start"]; span = l["end"] - l["start"]
        for c in cues:
            d = span * len(c) / total_chars
            n += 1
            srt.append(f"{n}\n{ts_srt(t)} --> {ts_srt(t + d - 0.04)}\n{two_lines(c)}\n")
            t += d
    lang = "hi" if tl.get("lang") == "hi" or re.search(r"[\u0900-\u097F]", " ".join(l["say"] for l in tl["lines"])) else "en"
    open(os.path.join(up, f"subtitles_{lang}.srt"), "w", encoding="utf-8").write("\n".join(srt))   # Hindi video → subtitles_hi.srt
    leftovers = sorted({m for l in tl["lines"] for m in re.findall(r"\b(?:[A-Z] ){1,}[A-Z]\b|\bslash (?!menu\b|commands?\b|in\b|to\b)\w+|\bdot \w+|Veet|vee", written(l["say"]))})

    # ── chapters (chapter cards merge into the scene after them) ──
    scenes = tl["scenes"]; names = kit.get("chapters") or {}
    rows, i = [], 0
    while i < len(scenes):
        s = scenes[i]
        if s["id"] in names:
            rows.append((0.0 if not rows else s["start"] - 0.4, names[s["id"]]))
        elif s["id"] in kit.get("merge_into_next", []) and i + 1 < len(scenes):
            rows.append((s["start"] - 0.4, names[scenes[i + 1]["id"]])); i += 1
        i += 1
    def lengths(r):
        return [(r[k + 1][0] if k + 1 < len(r) else tl["total"]) - r[k][0] for k in range(len(r))]
    # YouTube rule: every chapter >= 10 s. Merge any shorter chapter into the one before it.
    while len(rows) > 1 and min(lengths(rows)) < 10:
        k = lengths(rows).index(min(lengths(rows)))
        print(f"  note: chapter '{rows[k][1]}' is {lengths(rows)[k]:.0f}s (< 10s), merged into its neighbour")
        rows.pop(k if k > 0 else 1)
    lens = lengths(rows) or [0]
    # Shorts / short videos have no chapters: YouTube needs 0:00 first, >= 3 chapters, >= 10 s each, so skip them.
    has_chapters = bool(rows) and rows[0][0] == 0 and len(rows) >= 3 and min(lens) >= 10
    if has_chapters:
        chapters = "\n".join(f"{ts_yt(t)} {name}" for t, name in rows)
        open(os.path.join(up, "chapters.txt"), "w").write(chapters + "\n")
    else:
        print(f"  note: no YouTube chapters (needs >= 3 chapters of >= 10 s; this video has {len(rows)}): normal for Shorts")
        rows = []
        if os.path.exists(os.path.join(up, "chapters.txt")):
            os.remove(os.path.join(up, "chapters.txt"))

    # ── description + tags ──
    # photo/footage credits written by fetch_media.py (licences require attribution): goes before the hashtags
    cred_path = os.path.join(video_dir, "assets", "media", "credits.txt")
    credits = open(cred_path, encoding="utf-8").read().strip() if os.path.exists(cred_path) else ""
    desc = kit["description_intro"].strip() + ("\n\n⏱️ CHAPTERS\n" + chapters if has_chapters else "") + "\n\n" + kit["description_outro"].strip() + ("\n\n" + credits if credits else "") + "\n\n" + " ".join(kit["hashtags"]) + "\n"
    open(os.path.join(up, "description.txt"), "w").write(desc)
    tags = ", ".join(kit["tags"])
    open(os.path.join(up, "tags.txt"), "w").write(tags + "\n")

    # ── title ── kit "titles" (first = recommended) > existing title.txt > script.json "title"
    titles = kit.get("titles") or []
    if titles or not os.path.exists(os.path.join(up, "title.txt")):
        if not titles:
            sp = os.path.join(video_dir, "script.json")
            titles = [json.load(open(sp, encoding="utf-8")).get("title", "")] if os.path.exists(sp) else []
        write_titles(up, titles)

    # ── Instagram caption ──
    ig = kit.get("instagram")
    ig_note = ""
    if ig:
        tags_ig = ig.get("hashtags", [])
        cap = ig["caption"].strip() + ("\n\n" + " ".join(tags_ig) if tags_ig else "") + "\n"
        open(os.path.join(up, "instagram_caption.txt"), "w").write(cap)
        ig_note = f" · instagram caption: {len(cap)} chars (limit 2200), {len(tags_ig)} hashtags (limit 5)"
        if len(cap) > 2200 or len(tags_ig) > 5:
            print("  WARNING: Instagram caption over 2200 chars or more than 5 hashtags: Instagram will refuse or cut it")
    if len(kit["hashtags"]) > 15:
        print("  WARNING: more than 15 hashtags: YouTube ignores ALL hashtags on the video")
    if len(desc) > 5000 or len(tags) > 500:
        print("  WARNING: description over 5000 or tags over 500 characters: YouTube will refuse it")
    print(f"subtitles: {n} cues · chapters: {len(rows)}{f' (shortest {min(lens):.0f}s)' if rows else ''} · description: {len(desc)} chars (limit 5000) · tags: {len(tags)} chars (limit 500){ig_note}")
    print("phonetic leftovers in subtitles:", leftovers or "none")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
