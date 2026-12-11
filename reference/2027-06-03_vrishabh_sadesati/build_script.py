"""Writes script_short.json for राशि-भविष्य, 2027-06-03_vrishabh_sadesati (: वृषभ, साढ़ेसाती शुरू). R9 pacing. Facts: fact_check.md."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
S = lambda say, mood="narrate", pause=None: dict(say=say, mood=mood, **({"pause": pause} if pause is not None else {}))
scenes = [
 ("intro", 0.3, [
   S("वृषभ राशि वालों, // आपकी साढ़ेसाती की तारीख़, तय हो चुकी है।", "suspense", 0.5),
   S("तीन जून, दो हज़ार सत्ताईस।", "dramatic", 0.6),
   S("डरना है, या तैयारी करनी है? // आज साफ़ सुनिए।", "suspense")]),
 ("chaal", 1.5, [
   S("शनि की चाल।", "suspense", 0.5),
   S("शनि अभी मीन राशि में हैं, // आपसे ग्यारहवें घर में।", "narrate", 0.3),
   S("तीन जून की सुबह, // वो मेष में प्रवेश करेंगे।", "narrate", 0.4),
   S("और मेष, // आपसे बारहवाँ घर है।", "suspense")]),
 ("sadesati", 1.5, [
   S("साढ़ेसाती क्या है?", "suspense", 0.5),
   S("परंपरा में, चंद्र राशि से बारहवें, पहले और दूसरे घर में, // शनि के ढाई-ढाई साल,", "narrate", 0.3),
   S("यानी लगभग साढ़े सात साल। // यही साढ़ेसाती है।", "warm")]),
 ("mod", 1.5, [
   S("पर एक मोड़ है।", "suspense", 0.5),
   S("बीस अक्टूबर को, वक्री शनि, // कुछ महीनों के लिए मीन में लौटेंगे।", "narrate", 0.4),
   S("और तेईस फ़रवरी, दो हज़ार अट्ठाईस से, // फिर मेष में।", "narrate", 0.4),
   S("आपकी साढ़ेसाती, // दो हज़ार चौंतीस तक चलेगी।", "suspense")]),
 ("shastra", 1.5, [
   S("शास्त्र क्या कहते हैं?", "suspense", 0.5),
   S("वराहमिहिर की बृहत्संहिता, // बारहवें शनि को, दुख का समय बताती है।", "reflect", 0.4),
   S("और फलदीपिका के अनुसार, // मन ऐसे काम में थकता है, जिसका फल न मिले।", "reflect")]),
 ("abhi", 1.5, [
   S("पर उससे पहले, // एक अच्छी ख़बर!", "warm", 0.5),
   S("तीन जून तक, // शनि आपके ग्यारहवें घर में हैं।", "narrate", 0.3),
   S("और ग्यारहवें शनि को, // दोनों ग्रंथ शुभ मानते हैं।", "warm", 0.5),
   S("यानी तैयारी के लिए, // यही सबसे अच्छा समय है।", "warm")]),
 ("kadam", 1.5, [
   S("आपका पहला कदम।", "suspense", 0.5),
   S("तीन जून से पहले, // अधूरे काम पूरे कीजिए।", "warm", 0.3),
   S("और कोई भी नया काम, // दो बार सोचकर।", "warm", 0.5),
   S("मान्यता है कि हनुमान जी की भक्ति, // साढ़ेसाती में सहारा देती है।", "warm", 0.6),
   S("जिस वृषभ राशि वाले को, ये जानना चाहिए, // उसे ये वीडियो ज़रूर भेजिए।", "cta")]),
]
d = {
 "series": "devotional", "idea": 35, "storytelling": "canvas_tour", "technique": "rashi_bhavishya", "category": "jyotish",
 "look": "epic", "captions": {"style": "none"}, "tts_engine": "omnivoice", "voice_id": "hi_katha_normal", "style": "katha",
 "speed": 0.98, "guidance": 2.0, "lang": "hi", "polish": "clean", "humanize": {"speed_jitter": 0.02, "pause_jitter": 0.05},
 "gap_line": 0.26, "gap_chapter": 0.6, "lead_in_sec": 0.5, "tail_sec": 2.0,
 "music": {"file": "music/generated/desi_tanpura_yaman.mp3", "lufs": -20, "duck": "medium", "release": 350},
 "rail": [], "gap_scale": 3.6, "title": "वृषभ राशि: साढ़ेसाती की तारीख़ तय, 3 जून 2027", "video_type": "short",
 "target_minutes": 1.3, "format": "portrait", "renders": [{"format": "portrait", "res": "1080p"}], "audio_dir": "audio_short",
 "gap_scene": 0.9, "beat": 0.55,
 "chapters": [{"id": "rashi", "num": 1, "title": "वृषभ: साढ़ेसाती", "scenes": [dict(id=i, gap_before=g, lines=l) for i, g, l in scenes]}],
}
json.dump(d, open(os.path.join(H, "script_short.json"), "w"), ensure_ascii=False, indent=1)
print("lines:", sum(len(l) for _, _, l in scenes), "words:", sum(len(x["say"].replace("//", " ").split()) for _, _, l in scenes for x in l))
