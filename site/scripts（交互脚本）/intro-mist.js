/* 绢画色调的自然薄烟。只绘制透明叠层，不采样或模糊原视频。 */
const IntroMist = (() => {
    const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
    const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
    const random = seed => () => {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        let value = Math.imul(seed ^ seed >>> 15, 1 | seed);
        value = value + Math.imul(value ^ value >>> 7, 61 | value) ^ value;
        return ((value ^ value >>> 14) >>> 0) / 4294967296;
    };
    const noiseField = seed => {
        const rng = random(seed);
        const side = 128;
        const field = new Float32Array(side * side);
        for (let i = 0; i < field.length; i++) field[i] = rng();
        return (x, y) => {
            const ix = Math.floor(x), iy = Math.floor(y);
            const fx = smooth(x - ix), fy = smooth(y - iy);
            const x0 = ix & 127, x1 = (ix + 1) & 127;
            const y0 = (iy & 127) * side, y1 = ((iy + 1) & 127) * side;
            const a = field[y0 + x0] + (field[y0 + x1] - field[y0 + x0]) * fx;
            const b = field[y1 + x0] + (field[y1 + x1] - field[y1 + x0]) * fx;
            return a + (b - a) * fy;
        };
    };
    const closingPaperColor = '#efe7d6';
    const paperRgb = closingPaperColor.slice(1).match(/../g).map(channel => parseInt(channel, 16));
    let sprites;
    function smokeTexture(seed, cool) {
        const size = 512;
        const texture = document.createElement('canvas');
        texture.width = texture.height = size;
        const context = texture.getContext('2d', { alpha: true });
        const image = context.createImageData(size, size);
        const noise = noiseField(seed);
        const fractal = (x, y) => (noise(x, y) * .54 + noise(x * 2.03 + 19, y * 2.03 - 7) * .27
            + noise(x * 4.11 - 8, y * 4.11 + 37) * .13 + noise(x * 8.17 + 12, y * 8.17 - 21) * .06);
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const u = (x / (size - 1) - .5) * 2;
                const v = (y / (size - 1) - .5) * 2;
                // 拉伸、扭曲纹理，使雾丝顺风飘散；四边完全透明以免出现矩形接缝。
                const bendX = noise(x / 115 + 17, y / 115 + 25) - .5;
                const bendY = noise(x / 143 - 11, y / 143 + 6) - .5;
                const n = fractal(x / 74 + bendX * 2.8, y / 62 + bendY * 2.5);
                const edge = Math.pow(clamp(1 - (u * u + v * v)), 1.35);
                const density = Math.pow(clamp((n - .28) * 2.1), 1.25) * edge;
                const offset = (y * size + x) * 4;
                image.data[offset] = paperRgb[0];
                image.data[offset + 1] = paperRgb[1];
                image.data[offset + 2] = paperRgb[2];
                image.data[offset + 3] = Math.round(density * (cool ? 152 : 228));
            }
        }
        context.putImageData(image, 0, 0);
        return texture;
    }
    function prepare(root) {
        const canvas = root?.matches?.('canvas') ? root : root?.querySelector('canvas');
        if (!canvas) return { draw() {}, dispose() {} };
        const context = canvas.getContext('2d', { alpha: true });
        if (!context) return { draw() {}, dispose() {} };
        prewarm();
        canvas.dataset.palette = 'paper';
        let width = 0, height = 0, ratio = 1, lastProgress = 0, disposed = false;
        const resize = () => {
            const bounds = canvas.getBoundingClientRect();
            width = Math.max(1, bounds.width || root.clientWidth || innerWidth);
            height = Math.max(1, bounds.height || root.clientHeight || innerHeight);
            ratio = clamp(devicePixelRatio || 1, 1, 2);
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            context.imageSmoothingEnabled = true;
            context.imageSmoothingQuality = 'high';
        };
        const clouds = [
            // 分布刻意错开；没有左右镜像，也没有居中撕开的规则边缘。
            { x: -.14, y: .22, w: .94, h: 1.16, speed: .62, turn: -.14, seed: 0, alpha: .96 },
            { x: .28, y: .74, w: .86, h: 1.04, speed: .74, turn: .12, seed: 1, alpha: .96 },
            { x: .71, y: .13, w: .91, h: 1.22, speed: .60, turn: -.19, seed: 0, alpha: .91 },
            { x: .53, y: .47, w: 1.03, h: 1.13, speed: .55, turn: .08, seed: 1, alpha: .99 },
            { x: .02, y: .62, w: .75, h: .92, speed: .85, turn: -.1, seed: 2, alpha: .38 },
            { x: .43, y: .18, w: .96, h: 1.04, speed: .71, turn: .15, seed: 2, alpha: .35 },
            { x: 1.05, y: .79, w: .85, h: 1.10, speed: .56, turn: -.12, seed: 1, alpha: .81 }
        ];
        const draw = value => {
            if (disposed) return;
            const p = lastProgress = clamp(value);
            context.clearRect(0, 0, width, height);
            const veil = smooth(p / .15) * (1 - smooth((p - .23) / .65));
            if (veil < .001) return;
            for (let pass = 0; pass < 2; pass++) {
                clouds.forEach((cloud, index) => {
                    const flow = p * cloud.speed;
                    const swell = 1 + p * .16;
                    const w = width * cloud.w * swell;
                    const h = height * cloud.h * swell;
                    const x = width * (cloud.x + flow * .40 + Math.sin(p * 2.1 + index) * .014);
                    const y = height * (cloud.y - flow * .13 + Math.sin(p * 1.6 + index * .8) * .018);
                    context.save();
                    context.translate(x, y);
                    context.rotate(cloud.turn + Math.sin(p * 1.3 + index) * .052);
                    context.globalAlpha = veil * cloud.alpha * (pass ? .52 : .90);
                    if (pass) { context.translate(-width * .075, height * .045); context.scale(1.10, .92); }
                    context.drawImage(sprites[cloud.seed], -w / 2, -h / 2, w, h);
                    context.restore();
                });
            }
        };
        resize();
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { resize(); draw(lastProgress); }) : null;
        observer?.observe(root);
        const onResize = () => { resize(); draw(lastProgress); };
        if (!observer) window.addEventListener('resize', onResize);
        draw(0);
        return {
            draw,
            dispose() {
                if (disposed) return;
                draw(1); disposed = true;
                observer?.disconnect();
                if (!observer) window.removeEventListener('resize', onResize);
            }
        };
    }
    function prewarm() {
        sprites ||= [smokeTexture(10419, false), smokeTexture(24531, false), smokeTexture(31789, true)];
    }
    function prepareClosing(canvas) {
        const context = canvas.getContext('2d');
        const smoke = prepare(canvas);
        let progress = 0, revealing = false, disposed = false;
        const paperVeil = alpha => {
            if (alpha <= 0) return;
            context.save();
            context.setTransform(1, 0, 0, 1, 0, 0);
            context.globalAlpha = alpha;
            context.fillStyle = closingPaperColor;
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.restore();
        };
        const paint = () => {
            if (disposed) return;
            if (revealing) {
                smoke.draw(.18 + .82 * progress);
                paperVeil(1 - smooth(progress));
            } else {
                // 雾气逐渐聚拢，覆盖整个画面后交接下一幕。
                smoke.draw(.82 - .64 * smooth(progress));
                paperVeil(smooth(progress));
            }
        };
        const observer = new ResizeObserver(paint);
        observer.observe(canvas);
        return {
            draw(value) { revealing = false; progress = clamp(value); paint(); },
            reveal(value) { revealing = true; progress = clamp(value); paint(); },
            dispose() { if (disposed) return; disposed = true; observer.disconnect(); smoke.dispose(); }
        };
    }
    return { prepare, prewarm, prepareClosing, closingPaperColor };
})();
