"""House of a planet counted from a Moon sign (चंद्र राशि). Never count by hand.
    python3 -I tools/scripts/rashi_house.py कर्क        # for a planet in कर्क: house from each of the 12 rashis
"""
import sys
R = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"]
house = lambda moon, planet: (R.index(planet) - R.index(moon)) % 12 + 1
if __name__ == "__main__":
    p = sys.argv[1]
    for m in R:
        print(f"{m:>8}: {house(m, p)}")
