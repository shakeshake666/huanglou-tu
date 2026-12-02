/* 保留原画的中文题字与旁注，重排英文主标题。 */
const ReferenceCoverInk = (() => {
    const width = 1672;
    const height = 941;
    const clamp = value => Math.min(1, Math.max(0, value));
    const ease = value => {
        const t = clamp(value);
        return t * t * (3 - 2 * t);
    };

    function makeCanvas(w, h) {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        return canvas;
    }

    function makeInk(source, eraser, x, y, w, h, red = false) {
        const sheet = makeCanvas(w, h);
        const context = sheet.getContext('2d');
        const pixels = source.getImageData(x, y, w, h);
        const strength = new Float32Array(w * h);
        for (let i = 0; i < strength.length; i++) {
            const offset = i * 4;
            const r = pixels.data[offset];
            const g = pixels.data[offset + 1];
            const b = pixels.data[offset + 2];
            const light = .2126 * r + .7152 * g + .0722 * b;
            strength[i] = red
                ? clamp((r - g - 30) / 40) * clamp((220 - light) / 62)
                : clamp((213 - light) / 61) * clamp((24 - (r - g)) / 12);
        }

        const holes = eraser.createImageData(w, h);
        for (let row = 0; row < h; row++) {
            for (let column = 0; column < w; column++) {
                const i = row * w + column;
                let adjacent = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    const yy = row + dy;
                    if (yy < 0 || yy >= h) continue;
                    for (let dx = -1; dx <= 1; dx++) {
                        const xx = column + dx;
                        if (xx >= 0 && xx < w) adjacent = Math.max(adjacent, strength[yy * w + xx]);
                    }
                }
                // 浅色纸纹只有贴着墨迹时才会被纳入边缘遮罩。
                const coverage = adjacent > .40 ? clamp(strength[i] / .68) : 0;
                pixels.data[i * 4 + 3] = Math.round(coverage * 255);
                holes.data[i * 4 + 3] = Math.round(255 * Math.max(clamp(coverage * 6), clamp((adjacent - .45) * 1.25)));
            }
        }
        context.putImageData(pixels, 0, 0);
        eraser.putImageData(holes, x, y);
        return { sheet, x, y };
    }

    function restorePaper(target, mask) {
        const original = target.getImageData(0, 0, width, height);
        const restored = target.createImageData(width, height);
        restored.data.set(original.data);
        const pixels = original.data;
        const coverage = new Uint8Array(width * height);
        const stamp = [];
        for (let dy = -6; dy <= 6; dy++) {
            for (let dx = -6; dx <= 6; dx++) {
                const falloff = clamp((6.5 - Math.hypot(dx, dy)) / 2);
                if (falloff > 0) stamp.push([dx, dy, Math.round(falloff * 255)]);
            }
        }
        // 把原字边缘的浅色描边也盖住，以免文字显现前留下轮廓。
        for (let p = 0; p < coverage.length; p++) {
            if (mask.data[p * 4 + 3] < 66) continue;
            const x = p % width;
            const y = Math.floor(p / width);
            for (const [dx, dy, alpha] of stamp) {
                if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height) continue;
                const q = (y + dy) * width + x + dx;
                coverage[q] = Math.max(coverage[q], alpha);
            }
        }
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
        for (let p = 0; p < coverage.length; p++) {
            const amount = coverage[p] / 255;
            if (amount === 0) continue;
            const i = p * 4;
            const x = p % width;
            const y = Math.floor(p / width);
            let r = 0, g = 0, b = 0, total = 0;
            for (const [dx, dy] of directions) {
                for (let distance = 1; distance <= 48; distance++) {
                    const sx = x + distance * dx;
                    const sy = y + distance * dy;
                    if (sx < 0 || sx >= width || sy < 0 || sy >= height) break;
                    const q = sy * width + sx;
                    if (coverage[q] > 0) continue;
                    const sample = 4 * q;
                    const weight = 1 / (distance + 4);
                    r += pixels[sample] * weight;
                    g += pixels[sample + 1] * weight;
                    b += pixels[sample + 2] * weight;
                    total += weight;
                    break;
                }
            }
            if (!total) continue;
            restored.data[i] = pixels[i] * (1 - amount) + r / total * amount;
            restored.data[i + 1] = pixels[i + 1] * (1 - amount) + g / total * amount;
            restored.data[i + 2] = pixels[i + 2] * (1 - amount) + b / total * amount;
        }
        target.putImageData(restored, 0, 0);
    }

    function create(canvas, reference) {
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Cover lettering requires Canvas 2D.');
        canvas.width = width;
        canvas.height = height;

        const sheet = makeCanvas(width, height);
        const source = sheet.getContext('2d', { willReadFrequently: true });
        source.drawImage(reference, 0, 0, width, height);
        const eraseMask = makeCanvas(width, height);
        const eraser = eraseMask.getContext('2d');

        const chinese = [
            [548, 529, 148, 158],
            [698, 546, 148, 137],
            [846, 545, 119, 132],
            [964, 537, 141, 148],
        ].map(region => makeInk(source, eraser, ...region));
        // 清除原画中英文题名的位置，由封面的独立文字层显示新题名。
        makeInk(source, eraser, 597, 687, 486, 48);
        const details = [
            makeInk(source, eraser, 1325, 16, 324, 90),
            makeInk(source, eraser, 612, 735, 449, 31),
            makeInk(source, eraser, 65, 884, 280, 23),
            makeInk(source, eraser, 1355, 885, 281, 23),
            makeInk(source, eraser, 1109, 620, 46, 49, true),
            makeInk(source, eraser, 39, 887, 16, 17, true),
        ];

        function paint(layer, amount, softness = 0) {
            if (amount <= 0) return;
            context.save();
            const blur = softness * (1 - amount);
            if (blur > .18) {
                context.globalAlpha = amount * .24;
                context.filter = `blur(${blur.toFixed(2)}px)`;
                context.drawImage(layer.sheet, layer.x, layer.y);
                context.filter = 'none';
            }
            context.globalAlpha = amount;
            context.drawImage(layer.sheet, layer.x, layer.y);
            context.restore();
        }

        let lastTitle;
        let lastDetails;
        function draw(titleProgress, detailsProgress) {
            if (lastTitle === titleProgress && lastDetails === detailsProgress) return;
            lastTitle = titleProgress;
            lastDetails = detailsProgress;
            context.clearRect(0, 0, width, height);
            chinese.forEach((layer, i) => paint(layer, ease((titleProgress - i * .11) / .65), 3.2));
            details.forEach(layer => paint(layer, ease(detailsProgress)));
        }

        function eraseFrom(target) {
            restorePaper(target, eraser.getImageData(0, 0, width, height));
        }

        function finishReference(target, scenery) {
            const x = 594;
            const y = 687;
            const w = 495;
            const h = 48;
            target.drawImage(scenery, x, y, w, h, x, y, w, h);
        }

        return { draw, eraseFrom, finishReference };
    }

    return { create };
})();
