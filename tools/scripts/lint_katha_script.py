"""Check a Hindi katha / devotional script.json for the script mistakes the owner caught (2026-12-08), BEFORE any voice
is generated. Rules: strategy/inherited_rules/06_script_and_voice_rules.md.

    python3 -I tools/scripts/lint_katha_script.py videos/<…>/script.json

ERROR = fix before the voice (make_voiceover_v2.py stops on errors for Hindi katha/expressive scripts unless --force).
WARN  = read it and decide.
"""
import json, re, sys

ATTR = ["कथा कहती है", "कथा है", "कहते हैं", "मान्यता है", "कहा जाता है", "पुराणों में आता है", "शिव पुराण कहता है",
        "लोक मान्यता है", "भक्त मानते हैं", "माना जाता है"]
ATTR_RE = "|".join(sorted(map(re.escape, ATTR), key=len, reverse=True))
TRANSITIONS = ["चलिए", "आइए", "अब चलते हैं", "तो चलिए"]
DOT_MOODS = {"soft", "suspense", "reflect", "recite"}     # voice_engine keeps "…" only for these moods


def lines_of(cfg):
    chapters = cfg.get("chapters") or [{"id": "main", "scenes": cfg.get("scenes", [])}]
    for ch in chapters:
        for sc in ch.get("scenes", []):
            for i, ln in enumerate(sc.get("lines", [])):
                yield sc, i, ln


def lint(cfg):
    errs, warns = [], []
    # R0 · structure make_voiceover_v2.py needs (both were missed once: Idea_003 had no "chapters", Idea_007 no chapter "title")
    if not cfg.get("chapters"):
        errs.append('R0 no "chapters": wrap the scenes as "chapters": [{"id": …, "title": …, "scenes": [...]}]')
    for ch in cfg.get("chapters") or []:
        for k in ("id", "title", "scenes"):
            if k not in ch:
                errs.append(f'R0 chapter {ch.get("id", "?")} has no "{k}"')
    L = list(lines_of(cfg))
    if not L:
        return errs, warns
    say = lambda ln: ln["say"].replace(" // ", " ")

    # R1 · the video must open on a hook, not on an attribution
    first = say(L[0][2]).strip()
    if re.match(rf"^({ATTR_RE})", first):
        errs.append(f"R1 first line starts with an attribution, open with the hook instead: {first}")

    last_attr_scene = {}
    for sc, i, ln in L:
        s = say(ln)
        where = f"[{sc.get('id')} line {i + 1}]"
        # R2 · attribution must be a full clause: "कथा है कि …", never "कथा है, …"
        # flagged: opener + comma ("कथा है, …"), or a sentence that is only the opener ("कथा है।"). A verb at the end of a
        # normal sentence ("…उग्र माना जाता है।") is fine.
        for m in re.finditer(rf"(?:^|(?<=[।!?,]\s)|(?<=[।!?,]))\s*({ATTR_RE})\s*(,|।|$)|({ATTR_RE})\s*(,)", s):
            if m.group(1) is None:
                m_attr, m_p = m.group(3), m.group(4)
            else:
                m_attr, m_p = m.group(1), m.group(2)
            errs.append(f"R2 {where} \"{m_attr}{m_p}\" is a broken clause, write \"{m_attr} कि …\": {s}")
        # R3 · a transition opens its own line, never trails a sentence
        for t in TRANSITIONS:
            idx = s.find(t)
            if idx > 0:
                errs.append(f"R3 {where} \"{t}\" is mid-line; start a new line with it (and give the line before a pause): {s}")
        # R6 · "…" is turned into a comma unless the mood keeps it
        if ("…" in s or "..." in s) and ln.get("mood", sc.get("mood", cfg.get("mood", "narrate"))) not in DOT_MOODS:
            warns.append(f"R6 {where} \"…\" will be spoken as a comma in mood {ln.get('mood')!r}; use soft/suspense/reflect or \" // \": {s}")
        # R9 · dialogue on its own line
        if re.search(r"(बोले|बोली|बोला|कहा)\s*,\s*\S+.*", s) and not s.rstrip("।!?").endswith(("बोले", "बोली", "बोला", "कहा")):
            warns.append(f"R9 {where} speech is glued to \"बोले/कहा,\": put the spoken words on their own line with their own mood: {s}")
        # R7 · same attribution in two scenes in a row sounds repetitive
        m = re.search(rf"({ATTR_RE})", s)
        if m:
            last_attr_scene.setdefault(m.group(1), []).append(sc.get("id"))

    # R7
    scene_ids = []
    for sc, _, _ in L:
        if not scene_ids or scene_ids[-1] != sc.get("id"):
            scene_ids.append(sc.get("id"))
    for a, ids in last_attr_scene.items():
        pos = [scene_ids.index(x) for x in dict.fromkeys(ids)]
        if any(b - a_ == 1 for a_, b in zip(pos, pos[1:])):
            warns.append(f"R7 \"{a}\" opens the story in two scenes in a row; rotate (कथा है कि / कहते हैं कि / मान्यता है कि / पुराणों में आता है कि …)")
        if len(ids) > max(3, len(scene_ids) // 3):
            warns.append(f"R7 \"{a}\" used {len(ids)} times; rotate the openers")

    # R4 · feeling: not mostly "narrate"
    moods = [ln.get("mood", sc.get("mood", cfg.get("mood", "narrate"))) for sc, _, ln in L]
    share = moods.count("narrate") / len(moods)
    if share > 0.4:
        warns.append(f"R4 {share:.0%} of lines are \"narrate\" (max 40%): give each stop an arc, arrive → wonder → land")
    # R5 · punctuation as acting directions
    text = " ".join(say(ln) for _, _, ln in L)
    if "?" not in text:
        warns.append("R5 no \"?\" anywhere: the hook and the turn usually want a real question")
    if "!" not in text:
        warns.append("R5 no \"!\" anywhere: the wonder line of a story usually wants one")
    # R8 · pauses all the same = metronome
    pauses = [ln.get("pause") for _, _, ln in L if ln.get("pause") is not None]
    if len(pauses) >= 6 and len(set(pauses)) <= 1:
        warns.append(f"R8 every pause is {pauses[0]} s: vary them (≈0.3 flow, 0.6 after a reveal, 0.9 before a transition)")
    return errs, warns


def report(path, out=print):
    cfg = json.load(open(path, encoding="utf-8"))
    errs, warns = lint(cfg)
    for e in errs:
        out("  ERROR " + e)
    for w in warns:
        out("  WARN  " + w)
    out(f"script lint: {len(errs)} error(s), {len(warns)} warning(s) · rules: strategy/inherited_rules/06_script_and_voice_rules.md")
    return errs, warns


if __name__ == "__main__":
    e, _ = report(sys.argv[1])
    sys.exit(1 if e else 0)
