"""
Makes web-sized copies of your work, so the public site never contains your originals.

SETUP (once):   pip install pillow pymupdf
USAGE:          run from the portfolio folder (the one with index.html)

    python make_web_images.py "C:\\path\\to\\originals\\images"

  • The folder you pass in is READ ONLY: your originals are never touched. Keep it OUTSIDE the repo.
  • Web copies are written to assets/images/ with the same folder and file names, so
    data/designs.js keeps working without changes.
  • It also makes the JPG preview for every PDF and rewrites data/sizes.js (replaces make_previews.py).

WHAT IT DOES
  PNG / JPG / WEBP  resized to max 1400px wide (and 2000px tall), compressed
  PDF               rebuilt as a low-resolution, image-only PDF (no selectable text, not print quality)
                    + a JPG preview of page 1
  SVG / GIF         copied as they are (SVGs are already small)

OPTIONS
  --width 1400            max width in pixels
  --max-height 2000       max height in pixels
  --quality 85            JPG/WEBP quality (1-100)
  --pdf-quality 70        JPG quality inside the rebuilt PDFs
  --watermark "© Your Name"        add a small corner watermark to raster images and PDF pages
  --skip-watermark "Logos,Vector Art"   folders to leave un-watermarked
  --lossy-png             shrink big flat-colour PNGs by reducing them to 256 colours (smaller, slightly lossy)
  --force                 redo everything (use after changing any setting above)
"""
import argparse, io, json, re, shutil, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

Image.MAX_IMAGE_PIXELS = None
LANCZOS = getattr(Image, "Resampling", Image).LANCZOS
DITHER = getattr(Image, "Dither", Image).FLOYDSTEINBERG
RASTER = {".png", ".jpg", ".jpeg", ".webp"}

try:
    import fitz  # pymupdf
except ImportError:
    fitz = None

p = argparse.ArgumentParser(description="Make web-sized copies of your portfolio images.")
p.add_argument("src", help="folder containing your ORIGINAL images (kept outside the repo)")
p.add_argument("--out", default="assets/images", help="where the web copies go (default: assets/images)")
p.add_argument("--width", type=int, default=1400)
p.add_argument("--max-height", type=int, default=2000)
p.add_argument("--quality", type=int, default=85)
p.add_argument("--pdf-quality", type=int, default=70)
p.add_argument("--watermark", default="")
p.add_argument("--skip-watermark", default="")
p.add_argument("--lossy-png", action="store_true")
p.add_argument("--force", action="store_true")
args = p.parse_args()

src_root, out_root = Path(args.src).expanduser().resolve(), Path(args.out).resolve()
if not src_root.is_dir():
    sys.exit(f"Source folder not found: {src_root}")
if src_root == out_root or out_root in src_root.parents:
    sys.exit("Your originals folder must be OUTSIDE assets/images, otherwise they'd be overwritten.\n"
             "Move/copy the originals somewhere else first, then pass that folder.")
skip_wm = {s.strip().lower() for s in args.skip_watermark.split(",") if s.strip()}


def load_font(size):
    for name in ("arial.ttf", "Arial.ttf", "DejaVuSans.ttf", "Helvetica.ttc"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    try:
        return ImageFont.load_default(size)
    except TypeError:
        return ImageFont.load_default()


def watermark(im, text):
    im = im.convert("RGBA")
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    size = max(14, im.width // 45)
    font = load_font(size)
    box = d.textbbox((0, 0), text, font=font)
    w, h = box[2] - box[0], box[3] - box[1]
    x, y = im.width - w - size, im.height - h - size
    d.text((x + 1, y + 1), text, font=font, fill=(0, 0, 0, 90))
    d.text((x, y), text, font=font, fill=(255, 255, 255, 160))
    return Image.alpha_composite(im, layer)


def fit(im):
    scale = min(1, args.width / im.width, args.max_height / im.height)
    if scale < 1:
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), LANCZOS)
    return im


def do_raster(src, dest, use_wm):
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        had_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
        im = fit(im.convert("RGBA" if had_alpha else "RGB"))
    if use_wm:
        im = watermark(im, args.watermark)
    ext = src.suffix.lower()
    if ext in (".jpg", ".jpeg"):
        im.convert("RGB").save(dest, "JPEG", quality=args.quality, optimize=True, progressive=True)
    elif ext == ".webp":
        im.save(dest, "WEBP", quality=args.quality)
    else:
        if not had_alpha:
            im = im.convert("RGB")
            if args.lossy_png:
                im = im.quantize(256, dither=DITHER)
        im.save(dest, "PNG", optimize=True)


def do_pdf(src, dest, use_wm):
    """Rebuild as image-only PDF (low-res) and save a page-1 JPG preview beside it."""
    doc, out = fitz.open(src), fitz.open()
    preview = None
    for i, page in enumerate(doc):
        z = args.width / page.rect.width  # render every page about args.width px wide
        pix = page.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False)
        im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        if use_wm:
            im = watermark(im, args.watermark).convert("RGB")
        if i == 0:
            preview = im.copy()
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=args.pdf_quality, optimize=True)
        newp = out.new_page(width=page.rect.width, height=page.rect.height)
        newp.insert_image(newp.rect, stream=buf.getvalue())
    out.save(dest, deflate=True, garbage=4)
    if preview is not None:
        preview.save(dest.with_suffix(".jpg"), "JPEG", quality=args.quality, optimize=True, progressive=True)


def svg_size(path):
    txt = path.read_text(encoding="utf-8", errors="ignore")[:2000]
    vb = re.search(r'viewBox\s*=\s*"([\d.\-\s,]+)"', txt)
    if vb:
        n = [float(x) for x in re.split(r"[\s,]+", vb.group(1).strip())]
        if len(n) == 4 and n[2] > 0 and n[3] > 0:
            return [round(n[2]), round(n[3])]
    w = re.search(r'\swidth\s*=\s*"([\d.]+)', txt)
    h = re.search(r'\sheight\s*=\s*"([\d.]+)', txt)
    return [round(float(w.group(1))), round(float(h.group(1)))] if w and h else None


before = after = done = skipped = 0
warnings = []
for f in sorted(src_root.rglob("*")):
    if not f.is_file():
        continue
    rel = f.relative_to(src_root)
    ext = f.suffix.lower()
    if ext not in RASTER | {".pdf", ".svg", ".gif"}:
        continue
    dest = out_root / rel
    dest.parent.mkdir(parents=True, exist_ok=True)
    use_wm = bool(args.watermark) and (rel.parts[0].lower() not in skip_wm if len(rel.parts) > 1 else True)
    before += f.stat().st_size
    try:
        if ext == ".pdf" and not fitz:
            warnings.append(f"{rel}: skipped (pip install pymupdf to process PDFs)")
            continue
        fresh = dest.exists() and dest.stat().st_mtime >= f.stat().st_mtime and not args.force
        if fresh:
            skipped += 1
        else:
            if ext in RASTER:
                do_raster(f, dest, use_wm)
            elif ext == ".pdf":
                do_pdf(f, dest, use_wm)
            else:
                shutil.copyfile(f, dest)
            done += 1
            print("ok  ", rel)
        after += dest.stat().st_size
        if dest.stat().st_size > 1_500_000:
            warnings.append(f"{rel}: still {dest.stat().st_size/1e6:.1f} MB")
    except Exception as e:
        warnings.append(f"{rel}: FAILED ({e})")

# ---- sizes.js (lets the grid balance its columns)
sizes = {}
for f in sorted(out_root.rglob("*")):
    key = f.relative_to(out_root).as_posix()
    try:
        if f.suffix.lower() in RASTER | {".gif"}:
            with Image.open(f) as im:
                sizes[key] = list(im.size)
        elif f.suffix.lower() == ".svg":
            s = svg_size(f)
            if s:
                sizes[key] = s
    except Exception:
        pass
Path("data").mkdir(exist_ok=True)
Path("data/sizes.js").write_text(
    "// Generated by make_web_images.py: image sizes so the grid can balance its columns. Safe to overwrite.\n"
    "export const sizes = " + json.dumps(sizes, indent=1, ensure_ascii=False) + ";\n", encoding="utf-8")

print(f"\nProcessed {done}, up to date {skipped}.  Originals {before/1e6:.0f} MB  ->  web copies {after/1e6:.0f} MB")
print(f"Wrote data/sizes.js ({len(sizes)} images)")
if warnings:
    print("\nCheck these:")
    for w in warnings:
        print("  -", w)