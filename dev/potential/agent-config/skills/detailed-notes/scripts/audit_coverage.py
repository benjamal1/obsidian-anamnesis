#!/usr/bin/env python3
"""Mechanical ledger and source-segment coverage checks; NOT a semantic fidelity audit."""
import argparse
import json
from pathlib import Path

VALID = {'pending', 'covered', 'uncertain', 'superseded', 'excluded'}

def audit(units, coverage=None, segments=None):
    errors=[]
    ids=set()
    segids=set()
    last_start=-1
    for i,u in enumerate(units,1):
        uid=u.get('id')
        if not uid or uid in ids: errors.append(f'Unit {i}: missing/duplicate id: {uid}')
        ids.add(uid)
        status=u.get('status')
        if status not in VALID: errors.append(f'{uid}: invalid status {status}')
        if status == 'pending': errors.append(f'{uid}: still pending')
        if status in ('covered','uncertain') and not u.get('notes_section_id'):
            errors.append(f'{uid}: no notes_section_id')
        if status == 'excluded' and not u.get('flags'):
            errors.append(f'{uid}: excluded with no reason')
        if not u.get('content'): errors.append(f'{uid}: missing content')
        src=u.get('source_segment_ids') or []
        if not src: errors.append(f'{uid}: missing source segment IDs')
        segids.update(src)
        start=u.get('start_ms')
        if start is not None:
            if start < last_start: errors.append(f'{uid}: out of chronological timestamp order')
            last_start=start
        end=u.get('end_ms')
        if start is not None and end is not None and end < start:
            errors.append(f'{uid}: end precedes start')
    if segments is not None:
        known={s['id'] for s in segments}
        unknown=segids-known
        if unknown: errors.append(f'Unknown segment IDs: {sorted(unknown)[:10]}')
        # Not every transcript segment contains substantive teaching; omissions need documented exclusions.
        uncovered=known-segids
        if uncovered:
            errors.append(f'{len(uncovered)} transcript segment(s) never linked to a ledger unit; manually verify filler/exclusions: {sorted(uncovered)[:10]}')
    if coverage:
        if coverage.get('processed_segments') != coverage.get('input_segments'):
            errors.append('Processed segment count differs from input segment count')
        if coverage.get('audit_status')=='verified' and not coverage.get('semantic_audit_completed'):
            errors.append('Cannot claim verified without completed semantic audit')
    return errors

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('units',type=Path)
    ap.add_argument('--coverage',type=Path)
    ap.add_argument('--segments',type=Path)
    args=ap.parse_args()
    units=json.loads(args.units.read_text(encoding='utf-8'))
    coverage=json.loads(args.coverage.read_text(encoding='utf-8')) if args.coverage else None
    segments=json.loads(args.segments.read_text(encoding='utf-8')) if args.segments else None
    errors=audit(units,coverage,segments)
    print(f'Units: {len(units)}; mechanical checks: {"PASS" if not errors else "FAIL"}')
    for error in errors: print(' - '+error)
    if not errors: print('Semantic fidelity and source-to-ledger completeness still require review.')
    raise SystemExit(1 if errors else 0)

if __name__=='__main__':
    main()
