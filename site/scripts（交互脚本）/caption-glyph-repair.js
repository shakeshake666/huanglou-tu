/* 视频和字幕在同一张原生分辨率画布内合成，避免独立小画块错帧。 */
const CaptionGlyphRepair = (() => {
    const crop = { x: 880, y: 1202, width: 95, height: 96 };
    const plans = [
        { glyph: '洑', start: 167 / 30, end: 287 / 30, mask: '洑字_原字幕笔画掩膜.png' },
        { glyph: '枿', start: 712 / 30, end: 864 / 30, mask: '枿字_原字幕笔画掩膜.png' }
    ];
    let resources, currentRenderer;
    function neighbours(index) {
        const x = index % crop.width, y = Math.floor(index / crop.width), result = [];
        if (x) result.push(index - 1);
        if (x + 1 < crop.width) result.push(index + 1);
        if (y) result.push(index - crop.width);
        if (y + 1 < crop.height) result.push(index + crop.width);
        return result;
    }
    function preload() {
        if (resources) return resources;
        resources = (async () => {
            const font = new FontFace('HuanglouCaptionSong', 'url("assets（媒体素材）/字幕修复_思源宋体600.woff2")', { weight: '600' });
            const images = plans.map(plan => {
                const image = new Image(); image.src = 'assets（媒体素材）/' + plan.mask;
                return image;
            });
            await Promise.all([font.load(), ...images.map(image => image.decode())]);
            document.fonts.add(font);
            return plans.map((plan, index) => {
                const maskCanvas = document.createElement('canvas');
                maskCanvas.width = crop.width; maskCanvas.height = crop.height;
                const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
                maskCtx.drawImage(images[index], 0, 0);
                const pixels = maskCtx.getImageData(0, 0, crop.width, crop.height).data;
                const size = crop.width * crop.height, mask = new Uint8Array(size), unknown = [], core = [];
                for (let i = 0; i < size; i++) {
                    mask[i] = pixels[i * 4] > 127 ? 1 : 0;
                    if (mask[i]) unknown.push(i);
                    if (pixels[i * 4 + 1] > 127) core.push(i);
                }
                const seen = mask.slice(), layers = [];
                let remaining = unknown.length;
                while (remaining) {
                    const layer = unknown.filter(i => seen[i] && neighbours(i).some(j => !seen[j]));
                    if (!layer.length) throw new Error('Caption mask has no background boundary');
                    layers.push(layer);
                    for (const i of layer) seen[i] = 0;
                    remaining -= layer.length;
                }
                const glyph = document.createElement('canvas');
                glyph.width = crop.width; glyph.height = crop.height;
                const glyphCtx = glyph.getContext('2d');
                glyphCtx.font = '600 96px HuanglouCaptionSong'; glyphCtx.fillStyle = '#fff';
                const bounds = glyphCtx.measureText(plan.glyph);
                const width = bounds.actualBoundingBoxLeft + bounds.actualBoundingBoxRight;
                const height = bounds.actualBoundingBoxAscent + bounds.actualBoundingBoxDescent;
                glyphCtx.translate(11, 18); glyphCtx.scale(73 / width, 69 / height);
                glyphCtx.fillText(plan.glyph, bounds.actualBoundingBoxLeft, bounds.actualBoundingBoxAscent);
                return { ...plan, mask, unknown, core, layers, neighbours: unknown.map(neighbours), bitmap: glyph };
            });
        })().catch(error => { resources = null; throw error; });
        return resources;
    }
    function attach(video, canvas, signal) {
        if (signal.aborted) return { dispose() {} };
        currentRenderer?.dispose();
        let data, disposed = false, frameId, lastTime = -1, lastDrawTime = -1, draws = 0;
        const ctx = canvas.getContext('2d', { alpha: false });
        const sampleCanvas = document.createElement('canvas');
        sampleCanvas.width = crop.width; sampleCanvas.height = crop.height;
        const sample = sampleCanvas.getContext('2d', { willReadFrequently: true });
        const size = crop.width * crop.height;
        let buffer = new Float32Array(size * 3), next = new Float32Array(size * 3);
        const known = new Uint8Array(size), events = new AbortController();
        const hasVideoFrames = typeof video.requestVideoFrameCallback === 'function';
        let renderer;

        function repair(plan) {
            // 裁片取自刚绘好的整帧，不再独立采样另一个视频合成层。
            sample.drawImage(canvas, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
            const image = sample.getImageData(0, 0, crop.width, crop.height), original = image.data;
            for (let i = 0; i < size; i++) {
                known[i] = plan.mask[i] ? 0 : 1;
                for (let c = 0; c < 3; c++) buffer[i * 3 + c] = original[i * 4 + c];
            }
            for (const layer of plan.layers) {
                for (const i of layer) {
                    const adjacent = neighbours(i).filter(j => known[j]);
                    for (let c = 0; c < 3; c++) {
                        let sum = 0;
                        for (const j of adjacent) sum += buffer[j * 3 + c];
                        buffer[i * 3 + c] = sum / adjacent.length;
                    }
                }
                for (const i of layer) known[i] = 1;
            }
            next.set(buffer);
            for (let pass = 0; pass < 36; pass++) {
                for (let n = 0; n < plan.unknown.length; n++) {
                    const i = plan.unknown[n], adjacent = plan.neighbours[n];
                    for (let c = 0; c < 3; c++) {
                        let sum = 0;
                        for (const j of adjacent) sum += buffer[j * 3 + c];
                        next[i * 3 + c] = sum / adjacent.length;
                    }
                }
                [buffer, next] = [next, buffer];
            }
            let numerator = 0, denominator = 0;
            for (const i of plan.core) {
                for (let c = 0; c < 3; c++) {
                    numerator += original[i * 4 + c] - buffer[i * 3 + c];
                    denominator += 255 - buffer[i * 3 + c];
                }
            }
            const alpha = Math.max(0, Math.min(1, numerator / Math.max(1, denominator)));
            canvas.dataset.glyphAlpha = alpha.toFixed(4);
            if (alpha < .018) return false;
            for (const i of plan.unknown) for (let c = 0; c < 3; c++) original[i * 4 + c] = buffer[i * 3 + c];
            ctx.putImageData(image, crop.x, crop.y);
            ctx.globalAlpha = alpha; ctx.drawImage(plan.bitmap, crop.x, crop.y); ctx.globalAlpha = 1;
            return true;
        }
        function draw(time, presented) {
            if (disposed || signal.aborted || currentRenderer !== renderer || video.readyState < 2 || !video.videoWidth) return;
            // 原片70.3秒起烧入淡黑。保留此前清晰末景，解码与原声仍运行到真正片尾。
            if (time >= 70.3 && lastDrawTime >= 68) {
                canvas.dataset.tailHold = 'true';
                canvas.dataset.tailVideoTime = String(time);
                return;
            }
            if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
                canvas.width = video.videoWidth; canvas.height = video.videoHeight;
            }
            const start = performance.now();
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const plan = data?.find(item => time >= item.start && time < item.end);
            const repaired = plan ? repair(plan) : false;
            canvas.hidden = false;
            canvas.dataset.active = String(repaired);
            canvas.dataset.glyph = repaired ? plan.glyph : '';
            canvas.dataset.font = repaired ? 'Noto Serif SC 600' : '';
            canvas.dataset.mediaTime = String(time);
            canvas.dataset.presentedFrames = String(presented ?? ++draws);
            canvas.dataset.drawMs = (performance.now() - start).toFixed(3);
            canvas.dataset.tailHold = 'false';
            canvas.dataset.tailVideoTime = String(time);
            lastDrawTime = time;
        }
        function frame(now, metadata) {
            if (disposed || signal.aborted) return;
            const time = metadata?.mediaTime ?? video.currentTime;
            if (metadata || time !== lastTime) { draw(time, metadata?.presentedFrames); lastTime = time; }
            frameId = hasVideoFrames ? video.requestVideoFrameCallback(frame) : requestAnimationFrame(frame);
        }
        function pausedFrame() { if (video.paused) draw(video.currentTime); }
        function dispose() {
            if (disposed) return;
            disposed = true; events.abort(); signal.removeEventListener('abort', dispose);
            if (hasVideoFrames) video.cancelVideoFrameCallback(frameId); else cancelAnimationFrame(frameId);
            if (currentRenderer === renderer) {
                currentRenderer = null;
                canvas.hidden = true;
                canvas.dataset.active = 'false';
                canvas.dataset.glyph = '';
            }
        }
        renderer = { dispose };
        currentRenderer = renderer;
        canvas.dataset.error = '';
        canvas.dataset.tailHold = 'false';
        preload().then(loaded => { data = loaded; }).catch(error => {
            if (disposed) return;
            canvas.dataset.error = error.message;
            console.warn('Caption glyph resources unavailable.', error);
        });
        video.addEventListener('loadeddata', pausedFrame, { signal: events.signal });
        video.addEventListener('seeked', pausedFrame, { signal: events.signal });
        signal.addEventListener('abort', dispose, { once: true });
        pausedFrame();
        frameId = hasVideoFrames ? video.requestVideoFrameCallback(frame) : requestAnimationFrame(frame);
        return renderer;
    }
    return { attach, preload };
})();
