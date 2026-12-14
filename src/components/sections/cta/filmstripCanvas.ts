import type { HomePhotoItem } from "@/data/home";
import { imagekitUrl } from "@/hooks/useImageAspectRatios";

// Strips are at most 250 CSS px tall: 500px covers 2x screens (originals are several MB in total)
const FILM_TRANSFORM = "h-500,q-70";

/** A photo on the strip: its image, whether it has loaded, its aspect ratio and frame number. */
export interface FilmItem {
  img: HTMLImageElement;
  loaded: boolean;
  aspect: number;
  expNum: number;
}

/** Start loading the photos; each item fills in its real aspect ratio once its image loads. */
export function loadFilmItems(photos: HomePhotoItem[], startIndex: number): FilmItem[] {
  return photos.map((item, i) => {
    const src = imagekitUrl(typeof item === "string" ? item : item.url, FILM_TRANSFORM);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    const filmItem: FilmItem = {
      img,
      loaded: false,
      aspect: 1.33, // Default horizontal aspect until loaded
      expNum: ((startIndex + i) % 36) + 1,
    };

    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        filmItem.aspect = img.naturalWidth / img.naturalHeight;
        filmItem.loaded = true;
      }
    };

    // If already cached by browser
    if (img.complete && img.naturalWidth && img.naturalHeight) {
      filmItem.aspect = img.naturalWidth / img.naturalHeight;
      filmItem.loaded = true;
    }

    return filmItem;
  });
}

/**
 * Draw one frame of two endless film strips (tilted -2.5°) scrolling in opposite
 * directions, with sprocket holes moving in step with the film. `time` is in seconds.
 * `width`/`height` are in CSS pixels: scale the context by the device pixel ratio first.
 */
export function drawFilmstrip(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  row1: FilmItem[],
  row2: FilmItem[],
) {
  ctx.clearRect(0, 0, width, height);

  // Deep dark background matching theme
  ctx.fillStyle = "#070709";
  ctx.fillRect(0, 0, width, height);

  // Angled filmstrip matrix (subtle -2.5° tilt)
  const angleRad = (-2.5 * Math.PI) / 180;
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(angleRad);
  ctx.translate(-width / 2, -height / 2);

  // Extra horizontal margin to cover corners when tilted
  const extraMargin = Math.ceil(height * 0.12) + 220;

  // Narrow screens get shorter strips so several frames stay visible, as on desktop
  const rowH = Math.min(Math.round(height * 0.44), 250, Math.max(150, Math.round(width * 0.42)));
  const gapY = Math.round(height * 0.02);
  const startY = Math.max(8, Math.round((height - (rowH * 2 + gapY)) / 2));

  const drawRow = (
    items: FilmItem[],
    rowY: number,
    speed: number, // pixels per second
    direction: 1 | -1,
  ) => {
    if (!items || items.length === 0) return;

    const photoAreaH = rowH - 44; // 22px top rail + 22px bot rail
    const photoY = rowY + 22;
    const photoGap = 14;

    // Precompute widths of all photos in this row
    let totalTrackWidth = 0;
    const widths = items.map((it) => {
      // If vertical (aspect < 0.98), width is photoAreaH * aspect (full portrait frame, NO CROP)
      // If horizontal, width is photoAreaH * aspect (full landscape frame)
      const w = Math.round(photoAreaH * it.aspect);
      totalTrackWidth += w + photoGap;
      return w;
    });

    if (totalTrackWidth <= 0) return;

    // Continuous scrolling offset
    const rawOffset = (time * speed) % totalTrackWidth;
    const offset =
      direction === 1 ? -rawOffset : rawOffset - totalTrackWidth;

    // Seamless sprocket rails background spanning extended angled width
    ctx.fillStyle = "#050507";
    ctx.fillRect(-extraMargin, rowY, width + extraMargin * 2, 22);
    ctx.fillRect(
      -extraMargin,
      rowY + rowH - 22,
      width + extraMargin * 2,
      22,
    );

    // Top & Bottom rail border accents
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(-extraMargin, rowY + 21, width + extraMargin * 2, 1);
    ctx.fillRect(
      -extraMargin,
      rowY + rowH - 22,
      width + extraMargin * 2,
      1,
    );

    // Moving Sprocket Perforations in exact sync with filmstrip movement
    const perfSpacing = 28;
    const perfW = 14;
    const perfH = 14;
    const perfRadius = 3;
    const perfOffset = ((offset % perfSpacing) + perfSpacing) % perfSpacing;

    ctx.fillStyle = "rgba(23, 23, 23, 0.4)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 2;

    for (
      let px = -extraMargin + perfOffset - perfSpacing;
      px < width + extraMargin + perfSpacing;
      px += perfSpacing
    ) {
      // Top rail perforation (moves with film)
      ctx.beginPath();
      ctx.roundRect(px, rowY + 4, perfW, perfH, perfRadius);
      ctx.fill();

      // Top rail perforation bottom border (border-b-2 border-white/10)
      ctx.beginPath();
      ctx.moveTo(px + perfRadius, rowY + 4 + perfH);
      ctx.lineTo(px + perfW - perfRadius, rowY + 4 + perfH);
      ctx.stroke();

      // Bottom rail perforation (moves with film)
      ctx.beginPath();
      ctx.roundRect(px, rowY + rowH - 18, perfW, perfH, perfRadius);
      ctx.fill();

      // Bottom rail perforation bottom border (border-b-2 border-white/10)
      ctx.beginPath();
      ctx.moveTo(px + perfRadius, rowY + rowH - 18 + perfH);
      ctx.lineTo(px + perfW - perfRadius, rowY + rowH - 18 + perfH);
      ctx.stroke();
    }

    // Draw photos repeatedly to cover extended width + margins
    let curX =
      -extraMargin +
      (((offset % totalTrackWidth) + totalTrackWidth) % totalTrackWidth) -
      totalTrackWidth;
    while (curX < width + extraMargin) {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const pW = widths[i];

        // Only draw if within extended visible range
        if (curX + pW >= -extraMargin && curX <= width + extraMargin) {
          // Photo dark base frame
          ctx.fillStyle = "#000000";
          ctx.fillRect(curX, photoY, pW, photoAreaH);

          if (it.loaded) {
            ctx.save();
            //  saturation filter as requested
            ctx.filter = "saturate(0.60)";
            // Draw entire image preserving its natural aspect ratio
            ctx.drawImage(it.img, curX, photoY, pW, photoAreaH);
            ctx.restore();
          } else {
            // Subtle shimmer placeholder while loading
            ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
            ctx.fillRect(curX, photoY, pW, photoAreaH);
          }

          // Crisp film border
          ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
          ctx.lineWidth = 1;
          ctx.strokeRect(curX, photoY, pW, photoAreaH);

          // Neutral white exposure code (e.g. ▶ 14A)
          ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
          ctx.font = "bold 9px monospace";
          ctx.fillText(
            `▶ ${it.expNum}A`,
            curX + pW - 36,
            photoY + photoAreaH - 4,
          );
        }

        curX += pW + photoGap;
      }
    }
  };

  // Draw Row 1 scrolling Left
  drawRow(row1, startY, 48, 1);

  // Draw Row 2 scrolling Right
  drawRow(row2, startY + rowH + gapY, 42, -1);

  // Restore un-rotated context
  ctx.restore();
}
