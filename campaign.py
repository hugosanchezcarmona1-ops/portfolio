"""Convert a small, fictional editorial brief into review XML, never an SFCC payload."""

import argparse
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

TAGS = {"#": "title", "##": "section", ">": "copy", "@": "product"}
CATALOG = {"P01", "P02"}
XML_TEXT = re.compile(r"[\t\n\r\x20-\ud7ff\ue000-\ufffd\U00010000-\U0010ffff]*")


def compile_brief(text: str, language: str) -> str:
    if language not in {"es", "en"}:
        raise ValueError("Unsupported language")
    root = ET.Element("campaign", lang=language)
    products = set()
    previous = None
    for line, raw in enumerate(text.split("\n"), start=1):
        content = raw.strip()
        if not content:
            continue
        match = re.fullmatch(r"(##|#|>|@)\s+(.+)", content)
        if not match:
            raise ValueError(f"Line {line}: expected a marker, a space and text")
        marker, value = match.groups()
        tag = TAGS[marker]
        if not XML_TEXT.fullmatch(value):
            raise ValueError(f"Line {line}: invalid XML text")
        if (previous is None) != (tag == "title"):
            raise ValueError(f"Line {line}: use exactly one title at the start")
        if previous in {"title", "section"} and tag != "copy":
            raise ValueError(f"Line {line}: a heading needs body copy")
        if tag == "product":
            if value not in CATALOG or value in products:
                raise ValueError(f"Line {line}: unknown or repeated product")
            products.add(value)
            ET.SubElement(root, tag, ref=value)
        else:
            ET.SubElement(root, tag).text = value
        previous = tag
    if not products or previous in {"title", "section"}:
        raise ValueError("Expected at least one product and copy after each heading")
    ET.indent(root, space="  ")
    return ET.tostring(root, encoding="utf-8", xml_declaration=True).decode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("brief", type=Path)
    parser.add_argument("--lang", choices=["es", "en"], default="es")
    args = parser.parse_args()
    try:
        result = compile_brief(args.brief.read_text(encoding="utf-8"), args.lang)
    except (OSError, ValueError) as exc:
        parser.exit(2, f"{exc}\n")
    sys.stdout.buffer.write(result.encode("utf-8") + b"\n")


if __name__ == "__main__":
    main()
