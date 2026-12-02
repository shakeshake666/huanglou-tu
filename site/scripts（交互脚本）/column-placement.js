// Native page compositing keeps the user's PNG immutable. Only its linework
// is drawn; the coloured bracket is supplied by the live 3D rig. The source's
// explanatory heading and miniature inset are excluded from this display.
export async function createPlacementLayer(canvas, registration, { signal } = {}) {
    const aborted = () => new DOMException('位置图展示已结束', 'AbortError');
    if (signal?.aborted) throw aborted();
    const response = await fetch(new URL(`../assets（媒体素材）/${registration.imageFile}`, import.meta.url), { signal });
    if (!response.ok) throw new Error('对应的斗拱位置原图读取失败');
    const bitmap = await createImageBitmap(await response.blob());
    if (signal?.aborted) { bitmap.close(); throw aborted(); }
    const [sourceWidth, sourceHeight] = registration.sourceSize;
    if (bitmap.width !== sourceWidth || bitmap.height !== sourceHeight) { bitmap.close(); throw new Error('斗拱位置图尺寸与配准数据不一致'); }
    const lines = document.createElement('canvas'); lines.width = sourceWidth; lines.height = sourceHeight;
    const ctx = lines.getContext('2d', { willReadFrequently: true }); ctx.drawImage(bitmap, 0, 0); bitmap.close();
    const pixels = ctx.getImageData(0, 0, sourceWidth, sourceHeight), data = pixels.data;
    const box = registration.sourceModelBoxPixels, pad = 10;
    // All three supplied drawings use these separate source-page regions.
    // The second drawing's highest roof member starts at x=1464, so excluding
    // the heading only at the left keeps that roof tip intact.
    const excludedRegions = [
        { name: 'source heading', box: [0, 0, 1350, 215] },
        { name: 'miniature reference inset', box: [2440, 1810, sourceWidth, sourceHeight] }
    ];
    let whitePixels = 0, removedWoodPixels = 0, retainedPixels = 0, excludedPixels = 0;
    let minX = sourceWidth, minY = sourceHeight, maxX = 0, maxY = 0;
    for (let y = 0; y < sourceHeight; y++) for (let x = 0; x < sourceWidth; x++) {
        const at = (y * sourceWidth + x) * 4, r = data[at], g = data[at + 1], b = data[at + 2];
        const excluded = (x < 1350 && y < 215) || (x >= 2440 && y >= 1810);
        // Include the original wood silhouette in the fit even though its
        // pixels are removed below and supplied by the registered 3D model.
        if (!excluded && Math.min(r, g, b) < 254) {
            minX = Math.min(minX, x); maxX = Math.max(maxX, x + 1);
            minY = Math.min(minY, y); maxY = Math.max(maxY, y + 1);
        }
        const inModel = x >= box[0] - pad && x < box[2] + pad && y >= box[1] - pad && y < box[3] + pad;
        const wood = inModel && r > b + 2 && r >= g && g >= b;
        // Unmatte white with exact per-channel reconstruction on a white page.
        // This removes white, including antialiased pale pixels, without a white halo.
        const alpha = (255 - Math.min(r, g, b)) / 255;
        if (excluded || wood || alpha < 1 / 255) {
            data[at] = data[at + 1] = data[at + 2] = data[at + 3] = 0;
            if (excluded) excludedPixels++; else if (wood) removedWoodPixels++; else whitePixels++;
        } else {
            data[at] = Math.max(0, Math.min(255, (r - 255 * (1 - alpha)) / alpha));
            data[at + 1] = Math.max(0, Math.min(255, (g - 255 * (1 - alpha)) / alpha));
            data[at + 2] = Math.max(0, Math.min(255, (b - 255 * (1 - alpha)) / alpha));
            data[at + 3] = alpha * 255; retainedPixels++;
        }
    }
    if (maxX <= minX || maxY <= minY) throw new Error('对应斗拱位置图中未找到建筑线稿');
    const mainBounds = [minX, minY, maxX, maxY], mainWidth = maxX - minX, mainHeight = maxY - minY;
    ctx.putImageData(pixels, 0, 0);
    canvas.dataset.compositing = JSON.stringify({ sourceImage: registration.imageFile, sourceSize: registration.sourceSize,
        whiteBackgroundDrawn: false, colouredReferenceModelDrawn: false, whitePixels, removedWoodPixels, retainedPixels, excludedPixels,
        sourceHeadingDrawn: false, miniatureInsetDrawn: false, excludedRegions, mainBounds,
        method: 'immutable source PNG, native line-only alpha compositing' });
    let disposed = false, lastWidth = 0, lastHeight = 0, lastDpr = 0;
    const dispose = () => { if (disposed) return; disposed = true; canvas.width = canvas.height = 0; lines.width = lines.height = 0; signal?.removeEventListener('abort', dispose); };
    signal?.addEventListener('abort', dispose, { once: true });
    return {
        layout(width, height) {
            // Fit the architecture itself, not the source page's white margins.
            // Keep one uniform transform for both linework and registered rig.
            const margin = .03;
            const scale = Math.min(width * (1 - margin * 2) / mainWidth, height * (1 - margin * 2) / mainHeight);
            const contentLeft = (width - mainWidth * scale) / 2, contentTop = (height - mainHeight * scale) / 2;
            const left = contentLeft - minX * scale, top = contentTop - minY * scale;
            const dpr = Math.min(devicePixelRatio || 1, 1.5);
            if (!disposed && (lastWidth !== width || lastHeight !== height || lastDpr !== dpr)) {
                canvas.width = Math.max(1, Math.round(width * dpr)); canvas.height = Math.max(1, Math.round(height * dpr));
                const out = canvas.getContext('2d'); out.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0); out.clearRect(0, 0, width, height);
                out.drawImage(lines, minX, minY, mainWidth, mainHeight, contentLeft, contentTop, mainWidth * scale, mainHeight * scale);
                lastWidth = width; lastHeight = height; lastDpr = dpr;
            }
            return { left, top, scale, width: sourceWidth * scale, height: sourceHeight * scale,
                sourceCropPixels: mainBounds, margin,
                contentBounds: [contentLeft, contentTop, contentLeft + mainWidth * scale, contentTop + mainHeight * scale],
                targetOrigin: [left + registration.translationPixels[0] * scale, top + registration.translationPixels[1] * scale],
                pixelsPerModelUnit: scale * registration.pixelsPerModelUnit };
        },
        dispose
    };
}
