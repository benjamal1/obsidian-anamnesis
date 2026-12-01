#!/usr/bin/env python3
"""Fetch a YouTube transcript into the same segments.json format as prepare_transcript.py.

Needs youtube-transcript-api. Run without installing it:
    uvx --with youtube-transcript-api python fetch_youtube_transcript.py URL --out segments.json
"""
import argparse
import json
import re
import sys
from pathlib import Path

from youtube_transcript_api import YouTubeTranscriptApi

VIDEO_ID = re.compile(r'(?:v=|youtu\.be/|shorts/|embed/|live/)([\w-]{11})|^([\w-]{11})$')


def video_id(url_or_id):
    match = VIDEO_ID.search(url_or_id)
    if not match:
        raise ValueError(f'No YouTube video ID in: {url_or_id}')
    return match.group(1) or match.group(2)


def segments(snippets):
    records = []
    for snippet in snippets:
        text = ' '.join(snippet['text'].split())
        if not text:
            continue
        start = round(snippet['start'] * 1000)
        records.append({'id': f's{len(records)+1:06d}', 'start_ms': start,
                        'end_ms': start + round(snippet['duration'] * 1000), 'text': text})
    return records


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('video', help='YouTube URL or 11-character video ID')
    ap.add_argument('--lang', action='append', help='Preferred language code; repeatable (default: en)')
    ap.add_argument('--out', type=Path, default=Path('segments.json'))
    args = ap.parse_args()
    try:
        fetched = YouTubeTranscriptApi().fetch(video_id(args.video), languages=args.lang or ['en'])
    except Exception as error:
        sys.exit(f'Transcript unavailable: {error}')
    records = segments(fetched.to_raw_data())
    if not records:
        sys.exit('Transcript is empty.')
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    kind = 'auto-generated' if fetched.is_generated else 'manual'
    print(f'Wrote {len(records)} {kind} {fetched.language_code} segments to {args.out}')


if __name__ == '__main__':
    main()
