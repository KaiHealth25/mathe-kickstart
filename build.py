#!/usr/bin/env python3
"""Baut die Seite aus src/.

- index.html          vollständiges HTML-Dokument für das Hosting (GitHub Pages)
- artifact/index.html Fragment für die Claude-Artefakt-Version (die Plattform ergänzt <head>/<body>)

Aufruf: python3 build.py
"""
import base64
import pathlib

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
JS_ORDER = ["core.js", "mathml.js", "topics1.js", "topics2.js", "topics3.js", "topics0.js", "app.js"]


def strip_node_exports(code: str) -> str:
    return "\n".join(line for line in code.splitlines() if not line.startswith("if (typeof module"))


def main() -> None:
    shell = (SRC / "shell.html").read_text(encoding="utf-8")
    css = (SRC / "style.css").read_text(encoding="utf-8")
    js = "\n;\n".join(strip_node_exports((SRC / f).read_text(encoding="utf-8")) for f in JS_ORDER)
    font = base64.b64encode((SRC / "assets" / "departure-mono.woff2").read_bytes()).decode()
    if "</script" in js.lower():
        raise SystemExit("JS enthält </script – würde das Inline-Script beenden")
    page = shell.replace("{{DEPARTURE}}", font).replace("{{CSS}}", css).replace("{{JS}}", js)

    head, body = page.split("<!-- BODY -->", 1)
    full = f'<!doctype html>\n<html lang="de">\n<head>\n{head.strip()}\n</head>\n<body>\n{body.strip()}\n</body>\n</html>\n'
    (ROOT / "index.html").write_text(full, encoding="utf-8")

    (ROOT / "artifact").mkdir(exist_ok=True)
    (ROOT / "artifact" / "index.html").write_text(page.replace("<!-- BODY -->", ""), encoding="utf-8")
    print(f"index.html ({len(full) / 1024:.0f} KB) und artifact/index.html geschrieben")


if __name__ == "__main__":
    main()
