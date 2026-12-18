#!/usr/bin/env python3
"""Turns word timings into the CAPTIONS list for src/shots.js: ONE word per caption, on the spoken word, punctuation dropped.

    python captions.py <voiceover.words.json>    # from kit/words.py; paste the output over CAPTIONS and DURATION in src/shots.js
"""
import json
import re
import sys


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    words = json.load(open(sys.argv[1], encoding='utf-8'))
    assert words and all({'w', 's', 'e'} <= set(w) for w in words), 'expected a list of {"w", "s", "e"} from kit/words.py'
    print('export const CAPTIONS = [')
    for i, w in enumerate(words):
        text = re.sub(r'^[^\w]+|[^\w]+$', '', w['w']).replace("'", "\\'")
        end = f", {w['e'] + .4:.2f}" if i == len(words) - 1 else ''
        print(f"  [{w['s']:.2f}, '{text}'{end}],")
    print('];')
    print(f'export const DURATION = {words[-1]["e"] + 1.2:.2f};')


if __name__ == '__main__':
    main()
