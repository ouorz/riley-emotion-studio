"""Automatically detect and crop the 9 character squares from 情緒角色們.png."""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC_IMAGE = ROOT / "情緒角色們.png"
OUT_DIR = ROOT / "public" / "assets"

FILENAMES = [
    "joy.png",
    "sadness.png",
    "disgust.png",
    "anger.png",
    "fear.png",
    "anxiety.png",
    "embarrassment.png",
    "envy.png",
    "ennui.png",
]


def is_near_white(rgb: tuple[int, int, int], threshold: int = 240) -> bool:
    return rgb[0] >= threshold and rgb[1] >= threshold and rgb[2] >= threshold


def group_spans(indices: list[int], max_gap: int = 5, min_len: int = 80) -> list[tuple[int, int]]:
    spans: list[list[int]] = []
    for idx in indices:
        if not spans or idx > spans[-1][1] + max_gap:
            spans.append([idx, idx])
        else:
            spans[-1][1] = idx
    return [(a, b + 1) for a, b in spans if (b - a + 1) >= min_len]


def detect_boxes(im: Image.Image) -> list[tuple[int, int, int, int]]:
    w, h = im.size
    px = im.load()

    # Detect horizontal bands (rows of cards) separated by near-white gutters
    non_white_rows = [
        y for y in range(h) if any(not is_near_white(px[x, y]) for x in range(w))
    ]
    row_spans = group_spans(non_white_rows, max_gap=5, min_len=100)

    boxes: list[tuple[int, int, int, int]] = []
    for y0, y1 in row_spans:
        non_white_cols = [
            x for x in range(w) if any(not is_near_white(px[x, y]) for y in range(y0, y1))
        ]
        col_spans = group_spans(non_white_cols, max_gap=5, min_len=100)
        for x0, x1 in col_spans:
            # Refine y bounds strictly within this column span
            local_rows = [
                y for y in range(y0, y1) if any(not is_near_white(px[x, y]) for x in range(x0, x1))
            ]
            boxes.append((x0, local_rows[0], x1, local_rows[-1] + 1))
    return boxes


def strip_black_border(im: Image.Image, box: tuple[int, int, int, int]) -> tuple[int, int, int, int]:
    """Strip the outer black frame (and anti-aliased fringe) from a box."""
    x0, y0, x1, y1 = box
    px = im.load()
    max_border = 8

    def is_border_col(x: int) -> bool:
        sample_y = range(y0 + 12, y1 - 12)
        dark = sum(1 for y in sample_y if max(px[x, y]) < 45)
        return dark / max(1, len(sample_y)) > 0.85

    def is_border_row(y: int) -> bool:
        sample_x = range(x0 + 12, x1 - 12)
        dark = sum(1 for x in sample_x if max(px[x, y]) < 45)
        return dark / max(1, len(sample_x)) > 0.85

    def find_inner_start(indices, predicate) -> int:
        border_seen = False
        last_border = indices[0]
        for idx in indices:
            if predicate(idx):
                border_seen = True
                last_border = idx
            elif border_seen:
                break
        return last_border

    lx = find_inner_start(range(x0, min(x1, x0 + max_border)), is_border_col) + 2
    rx = find_inner_start(range(x1 - 1, max(x0 - 1, x1 - 1 - max_border), -1), is_border_col) - 1
    ty = find_inner_start(range(y0, min(y1, y0 + max_border)), is_border_row) + 2
    by = find_inner_start(range(y1 - 1, max(y0 - 1, y1 - 1 - max_border), -1), is_border_row) - 1

    # Normalize to square if off by 1-2px so all 9 portraits look uniform
    return (lx, ty, rx, by)


def main() -> None:
    if not SRC_IMAGE.exists():
        raise FileNotFoundError(f"找不到來源圖片：{SRC_IMAGE}")

    im = Image.open(SRC_IMAGE).convert("RGB")
    boxes = detect_boxes(im)
    if len(boxes) != len(FILENAMES):
        raise RuntimeError(f"預期偵測到 {len(FILENAMES)} 個角色方格，實際偵測到 {len(boxes)} 個：{boxes}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, box in zip(FILENAMES, boxes):
        inner = strip_black_border(im, box)
        cropped = im.crop(inner)
        out_path = OUT_DIR / name
        cropped.save(out_path, format="PNG", optimize=True)
        print(f"Saved {out_path.relative_to(ROOT)} ({cropped.size[0]}x{cropped.size[1]}) from {box} -> {inner}")


if __name__ == "__main__":
    main()
