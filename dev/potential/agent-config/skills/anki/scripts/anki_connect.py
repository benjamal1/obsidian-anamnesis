"""Minimal AnkiConnect client shared by anki_pull.py and anki_push.py (stdlib only)."""
import json
import urllib.error
import urllib.request

URL = "http://127.0.0.1:8765"
VERSION = 6
TIMEOUT_SECONDS = 30
EXIT_ANKI_UNREACHABLE = 2
CHUNK = 500


class AnkiConnectError(RuntimeError):
    pass


def invoke(action, **params):
    payload = json.dumps({"action": action, "version": VERSION, "params": params}).encode()
    request = urllib.request.Request(URL, payload, {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        reply = json.load(response)
    if reply.get("error"):
        raise AnkiConnectError(f"{action}: {reply['error']}")
    return reply["result"]


def reachable(call=None):
    try:
        (call or invoke)("version")
        return True
    except (urllib.error.URLError, OSError):
        return False


def chunked(call, action, key, ids):
    results = []
    for start in range(0, len(ids), CHUNK):
        results += call(action, **{key: ids[start:start + CHUNK]})
    return results
