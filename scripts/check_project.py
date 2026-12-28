#!/usr/bin/env python3
"""Automated integrity checker for Synthèse Arena.

Checks:
1. Code file sizes (root .js, .html, .css <= 80,000 bytes; warning >= 65,000 bytes).
2. SUIVI.md size (<= 14,000 bytes; warning >= 13,000 bytes) and AGENTS.md (<= 24,000 bytes).
3. JavaScript syntax of every root .js file via `node --check`.
4. index.html <script src="..."> consistency (exists, no duplicates, no orphan root .js).
5. Active version consistency between SUIVI.md and latest Git tag.

Usage:
    python3 scripts/check_project.py
    python3 scripts/check_project.py --vigilance
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

MAX_CODE_BYTES = 80_000
WARN_CODE_BYTES = 65_000
MAX_SUIVI_BYTES = 14_000
WARN_SUIVI_BYTES = 13_000
MAX_AGENTS_BYTES = 24_000

CODE_EXTS = {".js", ".html", ".css"}


def format_ko(size_bytes: int) -> str:
    return f"{size_bytes / 1000:.1f} Ko".replace(".", ",")


def get_root_code_files() -> list[Path]:
    return sorted(
        p for p in ROOT.iterdir()
        if p.is_file() and p.suffix in CODE_EXTS
    )


def check_sizes() -> tuple[list[str], list[str], list[tuple[str, int]]]:
    errors: list[str] = []
    warnings: list[str] = []
    vigilance: list[tuple[str, int]] = []

    for path in get_root_code_files():
        size = path.stat().st_size
        if size > MAX_CODE_BYTES:
            errors.append(f"POIDS > 80 000 B : {path.name} ({size:,} B)")
        elif size >= WARN_CODE_BYTES:
            warnings.append(f"Vigilance >= 65 000 B : {path.name} ({size:,} B)")
            vigilance.append((path.name, size))

    suivi = ROOT / "SUIVI.md"
    if not suivi.exists():
        errors.append("SUIVI.md introuvable à la racine.")
    else:
        size = suivi.stat().st_size
        if size > MAX_SUIVI_BYTES:
            errors.append(f"SUIVI.md > 14 000 B : {size:,} B")
        elif size >= WARN_SUIVI_BYTES:
            warnings.append(f"SUIVI.md proche du plafond (14 000 B) : {size:,} B")

    agents = ROOT / "AGENTS.md"
    if agents.exists():
        size = agents.stat().st_size
        if size > MAX_AGENTS_BYTES:
            errors.append(f"AGENTS.md > 24 000 B (plafond Antigravity) : {size:,} B")

    vigilance.sort(key=lambda item: item[1], reverse=True)
    return errors, warnings, vigilance


def check_js_syntax() -> tuple[list[str], int]:
    errors: list[str] = []
    js_files = sorted(p for p in ROOT.iterdir() if p.is_file() and p.suffix == ".js")

    node_bin = shutil.which("node")
    if not node_bin:
        return ["Node.js introuvable : impossible de vérifier la syntaxe JS."], len(js_files)

    for js_file in js_files:
        res = subprocess.run(
            [node_bin, "--check", str(js_file)],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            err_line = (res.stderr or res.stdout).strip().splitlines()[:3]
            errors.append(f"Syntaxe JS invalide dans {js_file.name} : {' | '.join(err_line)}")

    return errors, len(js_files)


def check_index_html() -> tuple[list[str], list[str], int]:
    errors: list[str] = []
    warnings: list[str] = []

    index_path = ROOT / "index.html"
    if not index_path.exists():
        return ["index.html introuvable."], warnings, 0

    html = index_path.read_text(encoding="utf-8")
    raw_scripts = re.findall(r'<script\s+[^>]*src="([^"]+)"', html)
    local_scripts = [s for s in raw_scripts if not s.startswith(("http://", "https://", "//"))]

    seen: set[str] = set()
    for script in local_scripts:
        if script in seen:
            errors.append(f"Script en double dans index.html : {script}")
        seen.add(script)
        if not (ROOT / script).exists():
            errors.append(f"Script manquant sur disque (référencé par index.html) : {script}")

    root_js_names = {p.name for p in ROOT.iterdir() if p.is_file() and p.suffix == ".js"}
    missing_from_html = sorted(root_js_names - seen)
    for orphan in missing_from_html:
        errors.append(f"Fichier .js racine absent de index.html : {orphan}")

    if 'href="styles.css"' not in html:
        warnings.append("styles.css non trouvé dans index.html.")
    elif not (ROOT / "styles.css").exists():
        errors.append("styles.css manquant sur disque.")

    return errors, warnings, len(local_scripts)


def check_version_sync() -> tuple[list[str], str | None, str | None]:
    warnings: list[str] = []
    suivi_version: str | None = None
    git_tag: str | None = None

    suivi = ROOT / "SUIVI.md"
    if suivi.exists():
        text = suivi.read_text(encoding="utf-8")
        m = re.search(r"\b(v\d+[a-z]*)\b", text[:1200])
        if m:
            suivi_version = m.group(1)

    git_bin = shutil.which("git")
    if git_bin and (ROOT / ".git").exists():
        res = subprocess.run(
            [git_bin, "describe", "--tags", "--abbrev=0"],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
        )
        if res.returncode == 0:
            git_tag = res.stdout.strip()
        else:
            warnings.append("Aucun tag Git trouvé (penser à poser un tag de version, ex. v75ah).")

    if suivi_version and git_tag and suivi_version != git_tag:
        warnings.append(
            f"Décalage version : SUIVI.md indique '{suivi_version}' mais le dernier tag Git est '{git_tag}'."
        )

    return warnings, suivi_version, git_tag


def main() -> int:
    parser = argparse.ArgumentParser(description="Vérification complète de Synthèse Arena")
    parser.add_argument(
        "--vigilance",
        action="store_true",
        help="Affiche la ligne de vigilance 65-80 Ko prête pour SUIVI.md",
    )
    args = parser.parse_args()

    size_errors, size_warnings, vigilance = check_sizes()

    if args.vigilance:
        line = ", ".join(f"`{name}` (`{format_ko(size)}`)" for name, size in vigilance)
        print(line + ".")
        return 0

    js_errors, js_count = check_js_syntax()
    html_errors, html_warnings, script_count = check_index_html()
    ver_warnings, suivi_ver, git_tag = check_version_sync()

    all_errors = size_errors + js_errors + html_errors
    all_warnings = size_warnings + html_warnings + ver_warnings

    suivi_size = (ROOT / "SUIVI.md").stat().st_size if (ROOT / "SUIVI.md").exists() else 0

    print("=== Synthèse Arena — Vérification automatique ===")
    print(f"Fichiers JS vérifiés : {js_count} ({script_count} chargés dans index.html)")
    print(f"SUIVI.md : {suivi_size:,} / {MAX_SUIVI_BYTES:,} B")
    print(f"Version SUIVI.md : {suivi_ver or 'non détectée'} | Dernier tag Git : {git_tag or 'aucun'}")

    if all_warnings:
        print(f"\nAlertes ({len(all_warnings)}) :")
        for w in all_warnings:
            print(f"  [!] {w}")

    if all_errors:
        print(f"\nERREURS ({len(all_errors)}) :")
        for e in all_errors:
            print(f"  [X] {e}")
        print("\nSTATUT : ÉCHEC")
        return 1

    print("\nSTATUT : OK (0 erreur)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
