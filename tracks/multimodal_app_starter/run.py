#!/usr/bin/env python3
"""Run the multimodal app starter track."""

from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from core.agent_runner.runner import main_for_track  # noqa: E402


if __name__ == "__main__":
    raise SystemExit(main_for_track(Path(__file__).resolve().parent))
