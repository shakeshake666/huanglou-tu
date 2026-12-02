/* 保留参考图中的题字轮廓，从原图读取墨迹并逐字显现。 */
const ScrollCoverLettering = (() => {
    const width = 1672;
    const height = 941;
    const ink = [65, 79, 65];
    const sealInk = [158, 69, 44];
    const clamp = value => Math.min(1, Math.max(0, value));
    const ease = value => {
        const t = clamp(value);
        return t * t * (3 - 2 * t);
    };

    function makeInkMask(source, x, y, width, height, red = false) {
        const sheet = document.createElement('canvas');
        sheet.width = width;
        sheet.height = height;
        const context = sheet.getContext('2d');
        const pixels = source.getImageData(x, y, width, height);
        const colour = red ? sealInk : ink;
        for (let i = 0; i < pixels.data.length; i += 4) {
            const r = pixels.data[i];
            const g = pixels.data[i + 1];
            const b = pixels.data[i + 2];
            const luma = .2126 * r + .7152 * g + .0722 * b;
            // 暖色纸纹与偏绿墨迹的色差可去掉题字四周的浅色底纹。
            const alpha = red
                ? clamp((r - g - 30) / 62) * clamp((223 - luma) / 60)
                : clamp((197 - luma) / 101) * clamp((g - r + 27) / 17);
            pixels.data[i] = colour[0];
            pixels.data[i + 1] = colour[1];
            pixels.data[i + 2] = colour[2];
            pixels.data[i + 3] = Math.round(alpha * 255);
        }
        context.putImageData(pixels, 0, 0);
        return { sheet, x, y };
    }

    function create(canvas, reference) {
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Cover lettering requires Canvas 2D.');
        canvas.width = width;
        canvas.height = height;

        const sheet = document.createElement('canvas');
        sheet.width = width;
        sheet.height = height;
        const source = sheet.getContext('2d', { willReadFrequently: true });
        source.drawImage(reference, 0, 0, width, height);

        // 分界放在实际字间的留白，避免切开笔画或串到相邻文字。
        const byColumns = (columns, y, height) => columns.slice(0, -1).map((x, index) =>
            makeInkMask(source, x, y, columns[index + 1] - x, height));
        const chinese = [
            [548, 534, 147, 152],
            [700, 554, 146, 126],
            [846, 553, 118, 121],
            [965, 546, 138, 135],
        ].map(region => makeInkMask(source, ...region));
        const english = byColumns([554, 596, 632, 668, 705, 741, 770, 806, 850, 895, 934, 970, 994, 1035, 1074, 1117], 694, 46);
        const englishOrder = [2, 3, 0, 1, 4, 6, 7, 5, 8, 9, 10, 11, 12, 13, 14];
        const details = [
            makeInkMask(source, 1325, 16, 324, 90),
            makeInkMask(source, 612, 741, 449, 29),
            makeInkMask(source, 65, 891, 280, 23),
            makeInkMask(source, 1355, 890, 281, 23),
            makeInkMask(source, 1109, 625, 45, 49, true),
            makeInkMask(source, 39, 894, 14, 17, true),
        ];

        function paint(layer, amount, softness = 0) {
            if (amount <= 0) return;
            context.save();
            const blur = softness * (1 - amount);
            if (blur > .15) {
                context.globalAlpha = amount * .28;
                context.filter = `blur(${blur.toFixed(2)}px)`;
                context.drawImage(layer.sheet, layer.x, layer.y);
            }
            context.filter = 'none';
            context.globalAlpha = amount;
            context.drawImage(layer.sheet, layer.x, layer.y);
            context.restore();
        }

        function draw(titleProgress, detailsProgress) {
            context.clearRect(0, 0, width, height);
            // 中英文共享时间原点，沿用原封面的逐字节奏与先虚后实的墨色。
            const elapsed = clamp(titleProgress) * 2200;
            chinese.forEach((layer, index) => paint(layer, ease((elapsed - index * 430) / 880), 8));
            english.forEach((layer, index) => paint(layer, ease((elapsed - englishOrder[index] * 120) / 520), 4));
            const amount = ease(detailsProgress);
            details.forEach(layer => paint(layer, amount));
        }

        return { draw };
    }

    return { create };
})();
