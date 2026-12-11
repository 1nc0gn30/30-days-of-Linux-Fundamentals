"""Curriculum structure, SVG XML & C syntax tests for 30-days-of-Linux-Fundamentals."""
import shutil
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_toc_and_svg_diagrams_valid():
    toc = (ROOT / "30-Days-Of-Linux-Fundamentals-Table-Of-Contents.md").read_text(encoding="utf-8")
    assert len(toc) > 300
    for svg in sorted((ROOT / "assets").glob("*.svg")):
        ET.fromstring(svg.read_text(encoding="utf-8"))


def test_control_c_syntax_if_gcc_available():
    src = ROOT / "control.c"
    assert src.is_file()
    gcc = shutil.which("gcc")
    if gcc:
        r = subprocess.run([gcc, "-fsyntax-only", str(src)], capture_output=True, text=True)
        assert r.returncode == 0, r.stderr
