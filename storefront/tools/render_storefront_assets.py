#!/usr/bin/env python3
from __future__ import annotations

import base64
from html import escape
from pathlib import Path
import shutil
import subprocess


RELEASE_ROOT = Path(__file__).resolve().parent
WORKSPACE_ROOT = RELEASE_ROOT.parent.parent
MARKETPLACE = WORKSPACE_ROOT / "outputs" / "marketplace-assets"
PREVIEWS = MARKETPLACE / "previews"

COLORS = {
    "canvas": "#F7F4EE",
    "forest": "#1E3A2F",
    "forest_dark": "#162B23",
    "amber": "#C8871B",
    "amber_soft": "#F2E2C7",
    "sage": "#D9E1DC",
    "muted": "#64766C",
    "white": "#FFFFFF",
}
FONT = (
    "-apple-system, BlinkMacSystemFont, Segoe UI, "
    "Noto Sans Devanagari, Nirmala UI, sans-serif"
)


def image_data(name: str) -> str:
    data = base64.b64encode((PREVIEWS / name).read_bytes()).decode("ascii")
    return f"data:image/png;base64,{data}"


def text_lines(
    lines: list[str],
    *,
    x: int,
    y: int,
    size: int,
    color: str,
    weight: int = 400,
    line_height: int | None = None,
    anchor: str = "start",
) -> str:
    step = line_height or int(size * 1.35)
    spans = "".join(
        f'<tspan x="{x}" dy="{0 if index == 0 else step}">{escape(line)}</tspan>'
        for index, line in enumerate(lines)
    )
    return (
        f'<text x="{x}" y="{y}" text-anchor="{anchor}" fill="{color}" '
        f'font-family="{FONT}" font-size="{size}" font-weight="{weight}">{spans}</text>'
    )


def brand(width: int, margin: int) -> str:
    return (
        f'<rect x="{margin}" y="{margin}" width="56" height="56" rx="14" '
        f'fill="{COLORS["forest"]}"/>'
        f'<path d="M{margin + 15} {margin + 13}h11v25h17v10H{margin + 15}z" '
        f'fill="{COLORS["canvas"]}"/>'
        f'<rect x="{margin + 15}" y="{margin + 49}" width="28" height="3" rx="1.5" '
        f'fill="{COLORS["amber"]}"/>'
        f'<text x="{margin + 72}" y="{margin + 39}" fill="{COLORS["forest"]}" '
        f'font-family="{FONT}" font-size="30" font-weight="700">Ledgerly</text>'
        f'<text x="{width - margin}" y="{margin + 36}" text-anchor="end" '
        f'fill="{COLORS["muted"]}" font-family="{FONT}" font-size="18" '
        f'font-weight="650">OFFLINE SOURCE-CODE STARTER</text>'
    )


def screenshot_panel(
    name: str,
    *,
    x: int,
    y: int,
    width: int,
    height: int,
    clip_id: str,
    label: str,
) -> tuple[str, str]:
    definition = (
        f'<clipPath id="{clip_id}"><rect x="{x}" y="{y}" width="{width}" '
        f'height="{height}" rx="24"/></clipPath>'
    )
    body = (
        f'<rect x="{x - 10}" y="{y - 10}" width="{width + 20}" height="{height + 20}" '
        f'rx="30" fill="{COLORS["forest_dark"]}" opacity="0.14"/>'
        f'<rect x="{x}" y="{y}" width="{width}" height="{height}" rx="24" '
        f'fill="{COLORS["white"]}"/>'
        f'<image x="{x}" y="{y}" width="{width}" height="{height}" '
        f'preserveAspectRatio="xMidYMid meet" clip-path="url(#{clip_id})" '
        f'href="{image_data(name)}"/>'
        f'<rect x="{x + 16}" y="{y + 16}" width="{max(116, len(label) * 11)}" '
        f'height="38" rx="19" fill="{COLORS["forest"]}" opacity="0.94"/>'
        f'<text x="{x + 32}" y="{y + 42}" fill="{COLORS["canvas"]}" '
        f'font-family="{FONT}" font-size="17" font-weight="700">{escape(label)}</text>'
    )
    return definition, body


def shell(width: int, height: int, content: str, definitions: str = "") -> str:
    margin = 64 if width == 1280 else 80
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}">'
        f'<defs>{definitions}</defs>'
        f'<rect width="{width}" height="{height}" fill="{COLORS["canvas"]}"/>'
        f'<rect x="{margin // 2}" y="{margin // 2}" width="{width - margin}" '
        f'height="{height - margin}" rx="42" fill="{COLORS["sage"]}" opacity="0.34"/>'
        f'{brand(width, margin)}{content}'
        f'<text x="{width - margin}" y="{height - margin // 2}" text-anchor="end" '
        f'fill="{COLORS["muted"]}" font-family="{FONT}" font-size="17" '
        f'font-weight="600">English · हिन्दी · Español</text>'
        "</svg>"
    )


def overview_slide(width: int, height: int) -> str:
    margin = 64 if width == 1280 else 80
    panel_w = 360 if width == 1280 else 500
    panel_h = 530 if width == 1280 else 880
    panel_x = width - margin - panel_w
    panel_y = 120 if width == 1280 else 190
    definition, panel = screenshot_panel(
        "android-overview.png",
        x=panel_x,
        y=panel_y,
        width=panel_w,
        height=panel_h,
        clip_id=f"overview-{width}",
        label="LIVE ANDROID BUILD",
    )
    content = (
        text_lines(
            ["Know what is owed.", "Act from one dashboard."],
            x=margin,
            y=205 if width == 1280 else 260,
            size=43 if width == 1280 else 58,
            color=COLORS["forest"],
            weight=700,
        )
        + text_lines(
            [
                "Outstanding, overdue, paid and recent",
                "documents stay separated by currency.",
            ],
            x=margin,
            y=330 if width == 1280 else 440,
            size=23 if width == 1280 else 31,
            color=COLORS["muted"],
            line_height=36 if width == 1280 else 48,
        )
        + pill_group(
            ["Offline-first", "Exact money math", "Search + filters"],
            x=margin,
            y=465 if width == 1280 else 665,
            scale=1 if width == 1280 else 1.3,
        )
        + panel
    )
    return shell(width, height, content, definition)


def invoices_slide(width: int, height: int) -> str:
    margin = 64 if width == 1280 else 80
    panel_w = 360 if width == 1280 else 500
    panel_h = 530 if width == 1280 else 880
    panel_x = margin
    panel_y = 120 if width == 1280 else 190
    definition, panel = screenshot_panel(
        "android-invoice.png",
        x=panel_x,
        y=panel_y,
        width=panel_w,
        height=panel_h,
        clip_id=f"invoice-{width}",
        label="ISSUED INVOICE",
    )
    text_x = panel_x + panel_w + (74 if width == 1280 else 100)
    content = (
        panel
        + text_lines(
            ["Quotes and invoices", "with guarded lifecycle rules."],
            x=text_x,
            y=225 if width == 1280 else 300,
            size=42 if width == 1280 else 56,
            color=COLORS["forest"],
            weight=700,
        )
        + text_lines(
            [
                "Draft → issued → paid or void",
                "Immutable issued snapshots",
                "Idempotent estimate conversion",
                "Two offline PDF layouts",
            ],
            x=text_x,
            y=360 if width == 1280 else 520,
            size=22 if width == 1280 else 30,
            color=COLORS["muted"],
            line_height=48 if width == 1280 else 68,
        )
    )
    return shell(width, height, content, definition)


def languages_slide(width: int, height: int) -> str:
    margin = 64 if width == 1280 else 80
    top = 170 if width == 1280 else 240
    gap = 26 if width == 1280 else 36
    panel_w = (width - 2 * margin - 2 * gap) // 3
    panel_h = 430 if width == 1280 else 760
    items = [
        ("android-overview.png", "ENGLISH DEFAULT"),
        ("android-hindi.png", "हिन्दी"),
        ("android-spanish.png", "ESPAÑOL"),
    ]
    definitions: list[str] = []
    panels: list[str] = []
    for index, (name, label) in enumerate(items):
        definition, panel = screenshot_panel(
            name,
            x=margin + index * (panel_w + gap),
            y=top,
            width=panel_w,
            height=panel_h,
            clip_id=f"language-{width}-{index}",
            label=label,
        )
        definitions.append(definition)
        panels.append(panel)
    content = (
        text_lines(
            ["Three languages. Your business data stays yours."],
            x=margin,
            y=160 if width == 1280 else 210,
            size=38 if width == 1280 else 52,
            color=COLORS["forest"],
            weight=700,
        )
        + "".join(panels)
    )
    return shell(width, height, content, "".join(definitions))


def cross_platform_slide(width: int, height: int) -> str:
    margin = 64 if width == 1280 else 80
    top = 190 if width == 1280 else 280
    phone_w = 270 if width == 1280 else 350
    phone_h = 430 if width == 1280 else 760
    web_w = 540 if width == 1280 else 700
    web_h = 380 if width == 1280 else 590
    gap = 32 if width == 1280 else 48
    definitions: list[str] = []
    panels: list[str] = []
    for index, (name, label) in enumerate(
        (("android-documents.png", "ANDROID"), ("ios-documents.png", "IOS"))
    ):
        definition, panel = screenshot_panel(
            name,
            x=margin + index * (phone_w + gap),
            y=top,
            width=phone_w,
            height=phone_h,
            clip_id=f"platform-{width}-{index}",
            label=label,
        )
        definitions.append(definition)
        panels.append(panel)
    web_x = width - margin - web_w
    definition, panel = screenshot_panel(
        "web-desktop.png",
        x=web_x,
        y=top + (30 if width == 1280 else 80),
        width=web_w,
        height=web_h,
        clip_id=f"platform-web-{width}",
        label="WEB",
    )
    definitions.append(definition)
    panels.append(panel)
    content = (
        text_lines(
            ["One Expo + TypeScript codebase."],
            x=margin,
            y=160 if width == 1280 else 210,
            size=40 if width == 1280 else 54,
            color=COLORS["forest"],
            weight=700,
        )
        + "".join(panels)
    )
    return shell(width, height, content, "".join(definitions))


def pdf_backup_slide(width: int, height: int) -> str:
    margin = 64 if width == 1280 else 80
    top = 190 if width == 1280 else 270
    panel_w = 330 if width == 1280 else 460
    panel_h = 445 if width == 1280 else 790
    gap = 34 if width == 1280 else 48
    definitions: list[str] = []
    panels: list[str] = []
    for index, (name, label) in enumerate(
        (
            ("android-invoice.png", "PDF + SHARE"),
            ("android-settings-dark.png", "BACKUP + RESTORE"),
        )
    ):
        definition, panel = screenshot_panel(
            name,
            x=margin + index * (panel_w + gap),
            y=top,
            width=panel_w,
            height=panel_h,
            clip_id=f"portable-{width}-{index}",
            label=label,
        )
        definitions.append(definition)
        panels.append(panel)
    text_x = margin + 2 * (panel_w + gap) + (10 if width == 1280 else 30)
    content = (
        text_lines(
            ["Portable by design."],
            x=margin,
            y=160 if width == 1280 else 210,
            size=40 if width == 1280 else 54,
            color=COLORS["forest"],
            weight=700,
        )
        + "".join(panels)
        + text_lines(
            [
                "Generate PDFs offline.",
                "Use native print/share.",
                "Export validated JSON.",
                "Restore without a backend.",
            ],
            x=text_x,
            y=270 if width == 1280 else 400,
            size=23 if width == 1280 else 31,
            color=COLORS["forest"],
            weight=650,
            line_height=64 if width == 1280 else 88,
        )
    )
    return shell(width, height, content, "".join(definitions))


def source_slide(width: int, height: int) -> str:
    margin = 64 if width == 1280 else 80
    code_x = width // 2 + 20
    code_y = 160 if width == 1280 else 250
    code_w = width - code_x - margin
    code_h = 470 if width == 1280 else 800
    content = (
        text_lines(
            ["Customize the product.", "Keep the tested core."],
            x=margin,
            y=220 if width == 1280 else 310,
            size=42 if width == 1280 else 58,
            color=COLORS["forest"],
            weight=700,
        )
        + text_lines(
            [
                "Strict TypeScript",
                "Clean domain boundaries",
                "Versioned local schema",
                "110 passing tests",
                "Buyer setup + architecture docs",
            ],
            x=margin,
            y=360 if width == 1280 else 520,
            size=22 if width == 1280 else 31,
            color=COLORS["muted"],
            line_height=48 if width == 1280 else 68,
        )
        + f'<rect x="{code_x}" y="{code_y}" width="{code_w}" height="{code_h}" '
        f'rx="28" fill="{COLORS["forest_dark"]}"/>'
        + f'<circle cx="{code_x + 34}" cy="{code_y + 34}" r="8" fill="#E16D5B"/>'
        + f'<circle cx="{code_x + 60}" cy="{code_y + 34}" r="8" fill="#E5B454"/>'
        + f'<circle cx="{code_x + 86}" cy="{code_y + 34}" r="8" fill="#6CBF84"/>'
        + code_lines(code_x + 38, code_y + 92, code_w - 76, width)
    )
    return shell(width, height, content)


def included_slide(width: int, height: int) -> str:
    margin = 64 if width == 1280 else 80
    box_y = 190 if width == 1280 else 280
    box_h = 430 if width == 1280 else 760
    gap = 32 if width == 1280 else 48
    box_w = (width - 2 * margin - gap) // 2
    left = [
        "Complete Expo source",
        "Android evaluation APK",
        "iOS Simulator build",
        "Static web demo",
        "English · Hindi · Spanish",
    ]
    right = [
        "Two PDF layouts",
        "Sample PDFs + previews",
        "Commercial license draft",
        "Setup + customization docs",
        "Locked dependencies",
    ]
    content = text_lines(
        ["A buyer-ready starting point."],
        x=margin,
        y=160 if width == 1280 else 210,
        size=40 if width == 1280 else 54,
        color=COLORS["forest"],
        weight=700,
    )
    for index, items in enumerate((left, right)):
        x = margin + index * (box_w + gap)
        content += (
            f'<rect x="{x}" y="{box_y}" width="{box_w}" height="{box_h}" rx="30" '
            f'fill="{COLORS["white"]}"/>'
        )
        for row, item in enumerate(items):
            y = box_y + (78 if width == 1280 else 128) + row * (
                68 if width == 1280 else 112
            )
            content += (
                f'<circle cx="{x + 52}" cy="{y - 8}" r="16" fill="{COLORS["amber"]}"/>'
                f'<path d="M{x + 44} {y - 8}l6 6 11-13" fill="none" '
                f'stroke="{COLORS["forest_dark"]}" stroke-width="4" '
                f'stroke-linecap="round" stroke-linejoin="round"/>'
                f'<text x="{x + 84}" y="{y}" fill="{COLORS["forest"]}" '
                f'font-family="{FONT}" font-size="{21 if width == 1280 else 30}" '
                f'font-weight="650">{escape(item)}</text>'
            )
    return shell(width, height, content)


def pill_group(items: list[str], *, x: int, y: int, scale: float) -> str:
    content = ""
    cursor = x
    for index, item in enumerate(items):
        width = int((len(item) * 12 + 44) * scale)
        fill = COLORS["amber_soft"] if index % 2 == 0 else COLORS["sage"]
        content += (
            f'<rect x="{cursor}" y="{y}" width="{width}" height="{int(48 * scale)}" '
            f'rx="{int(24 * scale)}" fill="{fill}"/>'
            f'<text x="{cursor + int(22 * scale)}" y="{y + int(32 * scale)}" '
            f'fill="{COLORS["forest"]}" font-family="{FONT}" '
            f'font-size="{int(18 * scale)}" font-weight="700">{escape(item)}</text>'
        )
        cursor += width + int(14 * scale)
    return content


def code_lines(x: int, y: int, available: int, canvas_width: int) -> str:
    widths = (0.72, 0.48, 0.84, 0.58, 0.67, 0.38, 0.76, 0.52)
    line_height = 44 if canvas_width == 1280 else 72
    thickness = 14 if canvas_width == 1280 else 20
    content = ""
    for index, ratio in enumerate(widths):
        indent = 0 if index in {0, 6, 7} else (24 if canvas_width == 1280 else 38)
        color = COLORS["amber"] if index in {0, 6} else (
            COLORS["sage"] if index % 2 else COLORS["canvas"]
        )
        content += (
            f'<rect x="{x + indent}" y="{y + index * line_height}" '
            f'width="{int((available - indent) * ratio)}" height="{thickness}" '
            f'rx="{thickness // 2}" fill="{color}" opacity="0.92"/>'
        )
    return content


def render_svg(svg: str, svg_path: Path, png_path: Path) -> None:
    svg_path.parent.mkdir(parents=True, exist_ok=True)
    png_path.parent.mkdir(parents=True, exist_ok=True)
    svg_path.write_text(svg + "\n", encoding="utf-8")
    subprocess.run(
        ["sips", "-s", "format", "png", str(svg_path), "--out", str(png_path)],
        check=True,
        stdout=subprocess.DEVNULL,
    )


def render_collection(
    directory: Path,
    *,
    width: int,
    height: int,
    cover: Path,
) -> None:
    if directory.exists():
        shutil.rmtree(directory)
    source = directory / "source"
    source.mkdir(parents=True)
    shutil.copy2(cover, directory / "01-ledgerly-cover.png")
    slides = (
        ("02-overview", overview_slide),
        ("03-invoices", invoices_slide),
        ("04-languages", languages_slide),
        ("05-cross-platform", cross_platform_slide),
        ("06-pdf-and-backup", pdf_backup_slide),
        ("07-source-code", source_slide),
        ("08-included", included_slide),
    )
    for name, builder in slides:
        render_svg(
            builder(width, height),
            source / f"{name}.svg",
            directory / f"{name}.png",
        )


def main() -> int:
    gumroad = MARKETPLACE / "gumroad"
    lemon = MARKETPLACE / "lemon-squeezy"
    render_collection(
        gumroad,
        width=1280,
        height=720,
        cover=MARKETPLACE / "ledgerly-cover-1280x720.png",
    )
    shutil.copy2(
        MARKETPLACE / "ledgerly-thumbnail-600x600.png",
        gumroad / "ledgerly-thumbnail-600x600.png",
    )
    render_collection(
        lemon,
        width=1600,
        height=1200,
        cover=MARKETPLACE / "ledgerly-cover-1600x1200.png",
    )
    print(gumroad)
    print(lemon)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
