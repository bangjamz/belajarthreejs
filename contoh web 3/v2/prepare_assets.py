#!/usr/bin/env python3
"""
Prepares clean, production-ready V2 brand & campus assets in v2/assets/:
  1. logo_seal.png               — Circular UIM seal WITH proper solid white circle fill
  2. logo_wordmark_navy.png      — Crisp alpha-keyed UiM wordmark (navy + crimson flame)
  3. logo_wordmark_white.png     — Crisp alpha-keyed UiM wordmark (white + crimson flame, for dark/blue BGs)
  4. logo_uim_combined_fixed.png — Official combined horizontal lockup (seal w/ white disc + navy wordmark)
  5. logo_uim_combined_light.png — Official combined horizontal lockup (seal w/ white disc + white wordmark)
  6. kampus_horizontal.png       — Campus Building 1 (16:9 horizontal hero)
  7. kampus_depan_uim.png        — Campus Building 2 front facade with yellow sign updated from
                                   "INSTITUT MAHARDIKA" -> "UNIVERSITAS INSAN MAHARDIKA"
"""

import os
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "Assets", "Logo")
OUT_DIR = os.path.join(ROOT, "v2", "assets")
os.makedirs(OUT_DIR, exist_ok=True)


def prepare_logos():
    # 1. Circular Seal (Logo FINAL UIM V1.png already has white circle inside; enforce pure white disc + clean trim)
    seal_src = Image.open(os.path.join(SRC_DIR, "Logo FINAL UIM V1.png")).convert("RGBA")
    arr = np.array(seal_src)
    h, w = arr.shape[:2]
    # Find bounding box of non-transparent pixels
    ys, xs = np.where(arr[:, :, 3] > 20)
    pad = 16
    x0, x1 = max(0, xs.min() - pad), min(w, xs.max() + pad)
    y0, y1 = max(0, ys.min() - pad), min(h, ys.max() + pad)
    # Make square
    side = max(x1 - x0, y1 - y0)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    sq = seal_src.crop((cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side))
    sq = sq.resize((900, 900), Image.Resampling.LANCZOS)

    # Guarantee razor-smooth anti-aliased solid white circular backing disc inside the seal (4x supersampled!)
    disc_hi = Image.new("RGBA", (3600, 3600), (0, 0, 0, 0))
    dd = ImageDraw.Draw(disc_hi)
    dd.ellipse((32, 32, 3568, 3568), fill=(255, 255, 255, 255))
    disc = disc_hi.resize((900, 900), Image.Resampling.LANCZOS)
    seal_final = Image.alpha_composite(disc, sq)
    seal_final.save(os.path.join(OUT_DIR, "logo_seal.png"))
    print("Saved logo_seal.png", seal_final.size)

    # 2. Wordmark from UIM Logo 2.png (3000x2000 RGB on pure white background)
    wm_src = Image.open(os.path.join(SRC_DIR, "UIM Logo 2.png")).convert("RGBA")
    warr = np.array(wm_src).astype(np.float32)
    r, g, b = warr[:, :, 0], warr[:, :, 1], warr[:, :, 2]

    # Distance from pure white (255, 255, 255) for smooth anti-aliased alpha matte
    dist_white = np.sqrt((255.0 - r) ** 2 + (255.0 - g) ** 2 + (255.0 - b) ** 2)
    # Smooth threshold: pure white -> alpha 0, colored ink -> alpha 255
    alpha = np.clip((dist_white - 18.0) / 95.0, 0.0, 1.0)

    # Un-premultiply edge colors against white so edges have zero white halo on dark backgrounds!
    a_safe = np.maximum(alpha, 0.08)
    r_clean = np.clip((r - 255.0 * (1.0 - a_safe)) / a_safe, 0, 255)
    g_clean = np.clip((g - 255.0 * (1.0 - a_safe)) / a_safe, 0, 255)
    b_clean = np.clip((b - 255.0 * (1.0 - a_safe)) / a_safe, 0, 255)

    navy_rgba = np.stack([r_clean, g_clean, b_clean, alpha * 255.0], axis=-1).astype(np.uint8)
    # Trim tightly
    ys, xs = np.where(navy_rgba[:, :, 3] > 20)
    pad = 24
    bx0, bx1 = max(0, xs.min() - pad), min(warr.shape[1], xs.max() + pad)
    by0, by1 = max(0, ys.min() - pad), min(warr.shape[0], ys.max() + pad)

    wm_navy = Image.fromarray(navy_rgba[by0:by1, bx0:bx1], "RGBA")
    # Resize cleanly to width 1400
    tw = 1400
    th = int(round(wm_navy.height * tw / wm_navy.width))
    wm_navy = wm_navy.resize((tw, th), Image.Resampling.LANCZOS)
    wm_navy.save(os.path.join(OUT_DIR, "logo_wordmark_navy.png"))
    print("Saved logo_wordmark_navy.png", wm_navy.size)

    # 3. Light / Dark-Background Variant of Wordmark: keep crimson flame vivid red, turn navy ink pure crisp white!
    larr = np.array(wm_navy).astype(np.float32)
    lr, lg, lb, la = larr[:, :, 0], larr[:, :, 1], larr[:, :, 2], larr[:, :, 3]
    # Red flame pixels have R significantly greater than B (R - B > 55)
    is_red = np.clip(((lr - lb) - 30.0) / 70.0, 0.0, 1.0)
    # Boost red slightly for luminous pop on dark blue, turn navy pixels pure chalk white (#F7F9FC)
    out_r = is_red * np.clip(lr * 1.15, 0, 255) + (1.0 - is_red) * 248.0
    out_g = is_red * np.clip(lg * 1.08, 0, 255) + (1.0 - is_red) * 250.0
    out_b = is_red * np.clip(lb * 1.05, 0, 255) + (1.0 - is_red) * 255.0
    white_rgba = np.stack([out_r, out_g, out_b, la], axis=-1).astype(np.uint8)
    wm_white = Image.fromarray(white_rgba, "RGBA")
    wm_white.save(os.path.join(OUT_DIR, "logo_wordmark_white.png"))
    print("Saved logo_wordmark_white.png", wm_white.size)

    # 4 & 5. Combined Horizontal Lockups matching Logo UIM V3 High.png proportions (WITH white circle inside seal!)
    def make_combined(wordmark_img, out_name):
        seal_h = 740
        seal_rs = seal_final.resize((seal_h, seal_h), Image.Resampling.LANCZOS)
        wm_h = int(seal_h * 0.92)
        wm_w = int(round(wordmark_img.width * wm_h / wordmark_img.height))
        wm_rs = wordmark_img.resize((wm_w, wm_h), Image.Resampling.LANCZOS)
        gap = 56
        total_w = seal_h + gap + wm_w + 40
        total_h = seal_h + 40
        canvas = Image.new("RGBA", (total_w, total_h), (0, 0, 0, 0))
        canvas.alpha_composite(seal_rs, (20, 20))
        canvas.alpha_composite(wm_rs, (20 + seal_h + gap, 20 + (seal_h - wm_h) // 2))
        canvas.save(os.path.join(OUT_DIR, out_name))
        print(f"Saved {out_name}", canvas.size)

    make_combined(wm_navy, "logo_uim_combined_fixed.png")
    make_combined(wm_white, "logo_uim_combined_light.png")


def prepare_campus_photos():
    # Copy horizontal campus photo cleanly
    shutil.copy2(
        os.path.join(SRC_DIR, "Gedung Kampus UIM - Horizontal Large.png"),
        os.path.join(OUT_DIR, "kampus_horizontal.png"),
    )
    print("Copied kampus_horizontal.png")

    # Edit Foto Kampus 2: replace yellow "INSTITUT MAHARDIKA" with "UNIVERSITAS INSAN MAHARDIKA"
    src_path = os.path.join(SRC_DIR, "Foto Kampus 2 Lurus Tampak Depan Fix Pohon.png")
    im = Image.open(src_path).convert("RGB")
    arr = np.array(im).astype(np.float32)
    H, W = arr.shape[:2]

    # Locate exact fascia arch curve & text zone (full image is 2528 x 1696)
    # From _sign_crop_before.png (crop x=834..1693, y=271..508):
    # - Book emblem sits roughly x=965..1052, y=322..454
    # - "INSTITUT MAHARDIKA" sits roughly x=1062..1512, y=334..406
    # - "CIREBON" sits roughly x=1192..1378, y=406..442
    # - Red fascia trim arcs gently: y_trim(x) peaks around x=1264 (y~305) and dips to y~324 at x=1040 / x=1490
    # Let's detect the exact blue wall pixels around "INSTITUT MAHARDIKA" and smoothly reconstruct the blue fascia!
    x_text0, x_text1 = 1054, 1545
    y_text0, y_text1 = 330, 412

    # First detect the exact bottom edge of the red roof trim per column so we sample ONLY clean blue wall below it
    rng = np.random.default_rng(42)
    clean_arr = arr.copy()

    # Expand erase box slightly rightward/upward to catch any drop shadow of INSTITUT MAHARDIKA
    # Notice the fascia has a gentle upward arch peaking at x=1264: dy_arch(x) = -13 * cos(...) or parabolic
    def arch_dy(x):
        # At x=1264 -> -11px (higher), at x=1040 or 1488 -> +4px (lower)
        u = (x - 1264.0) / 245.0
        return -11.0 + 15.0 * (u * u)

    for x in range(x_text0, x_text1):
        dy = int(round(arch_dy(x)))
        # Sample clean blue wall 8-16px ABOVE the yellow text (below red trim)
        y_top_s0 = max(318, 332 + dy)
        y_top_s1 = y_top_s0 + 8
        # Sample clean blue wall in the thin gap BETWEEN yellow text and CIREBON (or below if outside CIREBON)
        # Check pixel whiteness to avoid sampling CIREBON letters
        y_bot_center = 413 + dy
        top_strip = arr[y_top_s0:y_top_s1, x]
        # Clean blue has high B, low R (R < 50, B > 110)
        top_blue_mask = (top_strip[:, 0] < 55) & (top_strip[:, 2] > 105)
        if top_blue_mask.any():
            c_top = np.median(top_strip[top_blue_mask], axis=0)
        else:
            c_top = np.array([6.0, 74.0, 165.0])

        # Sample below text region (around y=446..458 below CIREBON, which is pure clean blue fascia!)
        bot_strip = arr[448 + dy // 2 : 460 + dy // 2, x]
        bot_blue_mask = (bot_strip[:, 0] < 55) & (bot_strip[:, 2] > 105)
        if bot_blue_mask.any():
            c_bot = np.median(bot_strip[bot_blue_mask], axis=0)
        else:
            c_bot = np.array([10.0, 88.0, 184.0])

        # Replace every pixel in the "INSTITUT MAHARDIKA" band (x=1058..1525, y=336+dy..406+dy)
        # ONLY where it is above CIREBON (y < 406 + dy)
        y_e0 = 337 + dy
        y_e1 = 407 + dy
        if 1056 <= x <= 1528:
            for y in range(y_e0, y_e1):
                frac = (y - y_top_s0) / max(1.0, (454 + dy // 2) - y_top_s0)
                col = c_top * (1.0 - frac) + c_bot * frac
                # Subtle matching sensor grain
                noise = rng.normal(0.0, 1.4, 3)
                # Feather top/bottom 3px edges smoothly
                w_edge = min(1.0, (y - y_e0 + 1) / 3.0, (y_e1 - y) / 3.0)
                clean_arr[y, x] = arr[y, x] * (1.0 - w_edge) + np.clip(col + noise, 0, 255) * w_edge

    # Slight horizontal smoothing inside the erased fascia patch to eliminate any vertical banding
    clean_img = Image.fromarray(np.clip(clean_arr, 0, 255).astype(np.uint8), "RGB")

    # Now render photorealistic 3D extruded yellow "UNIVERSITAS INSAN MAHARDIKA" following the exact fascia arch!
    # Font: DIN Condensed Bold matches the original condensed geometric architectural signage closely
    font_path = "/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf"
    if not os.path.exists(font_path):
        font_path = "/System/Library/Fonts/Supplemental/Arial Narrow Bold.ttf"

    # Render at 4x supersampling on transparent RGBA canvas, then apply parabolic arch warp & 3D extrusion!
    SS = 4
    sign_text = "UNIVERSITAS INSAN MAHARDIKA"
    target_w = 486  # Fits generously from x=1062 to x=1548 inside the curved arch right next to book emblem!
    # Measure and pick exact font size
    test_f = ImageFont.truetype(font_path, 52 * SS)
    tmp_d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    # Render with subtle letter tracking (+1.2px)
    tracking = 1.4 * SS

    def measure_tracked(font, txt, trk):
        widths = [tmp_d.textlength(ch, font=font) for ch in txt]
        return sum(widths) + trk * (len(txt) - 1), widths

    # Solve font size so width matches target_w * SS
    f_size = int(52 * SS)
    while True:
        font = ImageFont.truetype(font_path, f_size)
        tw_px, ch_widths = measure_tracked(font, sign_text, tracking)
        if tw_px <= target_w * SS:
            break
        f_size -= 2

    pad_s = 36 * SS
    cw = int(tw_px) + pad_s * 2
    ch = int(f_size * 1.65) + pad_s * 2

    # Helper to draw tracked glyphs onto an alpha mask
    def render_text_mask(offset_x=0, offset_y=0):
        m = Image.new("L", (cw, ch), 0)
        md = ImageDraw.Draw(m)
        cx = pad_s + offset_x
        cy = pad_s + offset_y
        for ch_c, w_c in zip(sign_text, ch_widths):
            md.text((cx, cy), ch_c, fill=255, font=font)
            cx += w_c + tracking
        return m

    # Build layered 3D signage at 4x:
    # Layer 1: Soft dark-navy cast shadow on blue wall
    m_shadow = render_text_mask(2.8 * SS, 5.2 * SS).filter(ImageFilter.GaussianBlur(radius=2.2 * SS))
    # Layer 2: Crisp 3D metal side-extrusion (stepped 1..3.5px downward-left like real channel letters!)
    m_extrude = Image.new("L", (cw, ch), 0)
    for step in range(1, 5):
        ms = render_text_mask(-step * 0.45 * SS, step * 0.85 * SS)
        m_extrude = Image.fromarray(np.maximum(np.array(m_extrude), np.array(ms)), "L")
    # Layer 3: Front yellow acrylic/metal face
    m_face = render_text_mask(0, 0)

    # Composite layers into RGBA sign strip
    strip = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    # Shadow layer
    sh_rgba = Image.new("RGBA", (cw, ch), (3, 24, 58, 0))
    sh_a = (np.array(m_shadow).astype(np.float32) * 0.62).astype(np.uint8)
    sh_rgba.putalpha(Image.fromarray(sh_a, "L"))
    strip = Image.alpha_composite(strip, sh_rgba)

    # 3D Extrusion bevel layer (warm dark ochre-gold matching original side faces)
    ex_rgba = Image.new("RGBA", (cw, ch), (156, 114, 14, 0))
    ex_rgba.putalpha(m_extrude)
    strip = Image.alpha_composite(strip, ex_rgba)

    # Front Face with subtle vertical sunlit golden gradient (#FCE04B top -> #DFB218 bottom)
    face_np = np.zeros((ch, cw, 4), dtype=np.uint8)
    ys_f = np.linspace(0.0, 1.0, ch)[:, None]
    # Locate vertical span of actual face glyphs for tight gradient
    fy = np.where(np.array(m_face) > 128)[0]
    fy0, fy1 = fy.min(), fy.max()
    u_y = np.clip((np.arange(ch)[:, None] - fy0) / max(1.0, fy1 - fy0), 0.0, 1.0)
    # Match exact warm sunlit yellow of original INSTITUT MAHARDIKA letters:
    # Top bright sunlight: (252, 224, 72) -> Bottom warm gold: (224, 179, 24)
    face_np[:, :, 0] = (252 * (1 - u_y) + 224 * u_y).astype(np.uint8)
    face_np[:, :, 1] = (224 * (1 - u_y) + 179 * u_y).astype(np.uint8)
    face_np[:, :, 2] = (72 * (1 - u_y) + 24 * u_y).astype(np.uint8)
    face_np[:, :, 3] = np.array(m_face)
    strip = Image.alpha_composite(strip, Image.fromarray(face_np, "RGBA"))

    # Downsample 4x -> 1x with crisp Lanczos
    strip_1x = strip.resize((cw // SS, ch // SS), Image.Resampling.LANCZOS)
    # Slight optical lens softness to match real telephoto lens
    strip_1x = strip_1x.filter(ImageFilter.GaussianBlur(radius=0.35))

    # Apply exact parabolic arch warp column-by-column matching the curved roof trim!
    sw, sh = strip_1x.size
    s_np = np.array(strip_1x)
    warped = np.zeros((sh + 30, sw, 4), dtype=np.uint8)
    paste_x = 1058 - (pad_s // SS)
    paste_y_base = 348 - (pad_s // SS)

    for col_x in range(sw):
        world_x = paste_x + col_x
        # Same gentle arch curve as fascia (higher in middle around x=1264, lower at sides)
        dy_f = arch_dy(world_x) + 11.0  # 0 at center peak, +15 at edges
        shift = int(round(dy_f))
        for y in range(sh):
            ny = y + shift + 4
            if 0 <= ny < warped.shape[0]:
                warped[ny, col_x] = s_np[y, col_x]

    warped_img = Image.fromarray(warped, "RGBA")
    out_rgba = clean_img.convert("RGBA")
    out_rgba.alpha_composite(warped_img, (paste_x, paste_y_base - 4))
    final_k2 = out_rgba.convert("RGB")
    out_k2_path = os.path.join(OUT_DIR, "kampus_depan_uim.png")
    final_k2.save(out_k2_path)
    print("Saved kampus_depan_uim.png", final_k2.size)

    # Save zoomed-in verification crop so we can visually inspect the edited signage!
    crop_after = final_k2.crop((int(W * 0.33), int(H * 0.16), int(W * 0.67), int(H * 0.30)))
    crop_after.save(os.path.join(OUT_DIR, "_sign_crop_after.png"))
    print("Saved _sign_crop_after.png for QA")


if __name__ == "__main__":
    prepare_logos()
    prepare_campus_photos()
    print("All V2 assets ready!")
