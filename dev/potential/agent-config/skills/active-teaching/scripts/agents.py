"""Run one prompt through a headless coding-agent CLI (claude, codex, or pi) and return its reply.

Each agent gets only the prompt text and the attached images. Nothing is read from or written to
the vault by the agent itself; the calling script owns all file I/O.
"""
import subprocess
from pathlib import Path

AGENTS = ("claude", "codex", "pi")
DEFAULT_TIMEOUT_SECONDS = 1800
STDERR_TAIL_CHARS = 2000


class AgentError(RuntimeError):
    pass


def _claude_command(workdir, images, model):
    cmd = [
        "claude", "-p",
        "--setting-sources", "project",
        "--disable-slash-commands",
        "--strict-mcp-config",
        "--no-session-persistence",
        "--allowedTools", "Read",
    ]
    if model:
        cmd += ["--model", model]
    # --add-dir is variadic, so it goes last; the prompt arrives on stdin.
    return cmd + ["--add-dir", str(workdir)]


def _claude_prompt(prompt, images):
    if not images:
        return prompt
    paths = "\n".join(f"- {path}" for path in images)
    return f"{prompt}\n\nBefore replying, view each attached slide image with the Read tool:\n{paths}\n"


def _codex_command(workdir, images, model, reply_file):
    cmd = ["codex", "exec", "--skip-git-repo-check", "-s", "read-only", "-C", str(workdir), "-o", str(reply_file)]
    if model:
        cmd += ["-m", model]
    if images:
        cmd += ["-i", *map(str, images)]
    return cmd


def _pi_command(images, model, prompt):
    cmd = ["pi", "-p", "-nt", "-nc", "--no-session"]
    if model:
        cmd += ["--model", model]
    return cmd + [f"@{path}" for path in images] + [prompt]


def run_agent(agent, prompt, images, workdir, model=None, timeout=DEFAULT_TIMEOUT_SECONDS):
    """Return the agent's final reply text. Raises AgentError on a failed or empty run."""
    if agent not in AGENTS:
        raise AgentError(f"unknown agent {agent!r}; choose one of {', '.join(AGENTS)}")
    workdir = Path(workdir)
    images = [Path(image) for image in images]
    reply_file = workdir / "codex-reply.txt"

    if agent == "claude":
        cmd, stdin = _claude_command(workdir, images, model), _claude_prompt(prompt, images)
    elif agent == "codex":
        reply_file.unlink(missing_ok=True)
        cmd, stdin = _codex_command(workdir, images, model, reply_file), prompt
    else:
        cmd, stdin = _pi_command(images, model, prompt), None

    try:
        result = subprocess.run(cmd, input=stdin, capture_output=True, text=True, cwd=workdir, timeout=timeout)
    except FileNotFoundError as error:
        raise AgentError(f"{agent} CLI not found on PATH") from error
    except subprocess.TimeoutExpired as error:
        raise AgentError(f"{agent} timed out after {timeout}s") from error
    if result.returncode != 0:
        raise AgentError(f"{agent} exited {result.returncode}: {result.stderr[-STDERR_TAIL_CHARS:]}")

    reply = reply_file.read_text(encoding="utf-8") if agent == "codex" and reply_file.exists() else result.stdout
    if not reply.strip():
        raise AgentError(f"{agent} returned an empty reply: {result.stderr[-STDERR_TAIL_CHARS:]}")
    return reply
