#!/usr/bin/env python3
"""Normalize SRT/VTT cues into sequential JSON with source timestamps. Python stdlib only.

For YouTube videos, use fetch_youtube_transcript.py instead.
"""
import argparse
import html
import json
import re
from pathlib import Path

TIMECODE = re.compile(r'(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})')
RANGE = re.compile(r'^\s*(\S+)\s*-->\s*(\S+)')
TAG = re.compile(r'<[^>]+>')

def milliseconds(raw):
    m = TIMECODE.match(raw)
    if not m:
        raise ValueError(f'Bad timestamp: {raw}')
    hours, minutes, seconds, ms = m.groups()
    return ((int(hours or 0)*3600 + int(minutes)*60 + int(seconds))*1000 + int(ms.ljust(3,'0')))

def parse(text):
    text = text.lstrip('\ufeff').replace('\r\n','\n').replace('\r','\n')
    blocks = re.split(r'\n\s*\n', text)
    segments = []
    for block in blocks:
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        if not lines or lines[0] in ('WEBVTT',):
            continue
        if lines[0].startswith(('NOTE ', 'STYLE', 'REGION')):
            continue
        idx = next((i for i, line in enumerate(lines) if '-->' in line), None)
        if idx is None:
            continue
        match = RANGE.match(lines[idx])
        if not match:
            continue
        start, end = milliseconds(match.group(1)), milliseconds(match.group(2))
        if end < start:
            raise ValueError(f'Cue end before start: {lines[idx]}')
        content = ' '.join(html.unescape(TAG.sub('', ' '.join(lines[idx+1:]))).split())
        if content:
            segments.append({'id':f's{len(segments)+1:06d}', 'start_ms':start, 'end_ms':end, 'text':content})
    return segments

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('input', type=Path)
    ap.add_argument('--out', type=Path, default=Path('segments.json'))
    args = ap.parse_args()
    records = parse(args.input.read_text(encoding='utf-8-sig'))
    if not records:
        ap.error('No valid SRT/VTT subtitle cues found. For TXT input, preserve paragraphs manually; do not fabricate timestamps.')
    args.out.parent.mkdir(parents=True,exist_ok=True)
    args.out.write_text(json.dumps(records, ensure_ascii=False, indent=2)+'\n',encoding='utf-8')
    print(f'Wrote {len(records)} timestamped cues to {args.out}')

if __name__ == '__main__':
    main()
