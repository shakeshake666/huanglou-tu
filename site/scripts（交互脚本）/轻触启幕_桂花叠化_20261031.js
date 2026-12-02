/* 启幕净底保留轻触反馈，松手后叠化到封面。 */
const StartGate = (() => {
    let preparation, events, feedbackRun, animationRun;
    const root = () => document.getElementById('scene-0');
    const button = () => document.getElementById('start-screen-button');
    const clamp = n => Math.min(1, Math.max(0, n));
    const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
    function paintLandscape(image) {
        const landscape = document.getElementById('start-screen-landscape');
        landscape.width = image.naturalWidth;
        landscape.height = image.naturalHeight;
        const context = landscape.getContext('2d');
        if (!context) return;
        context.drawImage(image, 0, 0);
        const patch = document.createElement('canvas');
        const radius = 21;
        const size = patch.width = patch.height = radius * 2;
        const brush = patch.getContext('2d');
        const flowers = [
            [57, 302, 42], [224, 415, 48], [225, 540, 46], [454, 703, 43],
            [468, 814, 37], [928, 615, 44], [1166, 843, 46], [1313, 288, 44],
            [1335, 425, 42], [1545, 385, -46]
        ];
        // 从附近同一行取纸纹或山水，用柔边覆盖净底上原有的散花。
        const feather = brush.createRadialGradient(radius, radius, 13, radius, radius, radius);
        feather.addColorStop(0, '#000');
        feather.addColorStop(1, 'transparent');
        for (const [x, y, offset] of flowers) {
            brush.clearRect(0, 0, size, size);
            brush.drawImage(image, x - radius + offset, y - radius, size, size, 0, 0, size, size);
            brush.globalCompositeOperation = 'destination-in';
            brush.fillStyle = feather;
            brush.fillRect(0, 0, size, size);
            brush.globalCompositeOperation = 'source-over';
            context.drawImage(patch, x - radius, y - radius);
        }
        landscape.hidden = false;
    }

    function prepare() {
        if (preparation) return preparation;
        const decode = selector => Promise.all([...document.querySelectorAll(selector)].map(image => image.decode()));
        const image = document.getElementById('start-screen-plate');
        const startArt = image.decode().then(() => {
            paintLandscape(image);
            root().dataset.assets = 'ready';
        }).catch(error => {
            root().dataset.assets = 'fallback';
            console.warn('Start-screen landscape unavailable.', error);
        });
        const cover = decode('#intro-title img').catch(error => console.warn('Cover preload unavailable.', error));
        return preparation = Promise.all([startArt, cover]);
    }
    function resetFeedback() {
        feedbackRun?.abort();
        feedbackRun = null;
        document.getElementById('start-screen-label').style.transform = '';
    }
    function startFeedback() {
        if (feedbackRun || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const run = feedbackRun = new AbortController();
        const label = document.getElementById('start-screen-label');
        const draw = p => {
            // 触屏首帧开始放大，随后平缓回到原字号。
            const peak = .28;
            const scale = p < peak ? 1.03 + .025 * ease(p / peak)
                : 1 + .055 * (1 - ease((p - peak) / (1 - peak)));
            label.style.transform = `translate(-50%, -50%) scale(${scale})`;
        };
        draw(0);
        void CoverTear.visibleTime(780, draw, run.signal).catch(error => {
            if (error.name !== 'AbortError') console.warn('Start-screen motion interrupted.', error);
        });
    }
    function reset() {
        animationRun?.abort();
        events?.abort();
        events = new AbortController();
        const el = root();
        el.hidden = false;
        el.dataset.phase = 'waiting';
        el.dataset.progress = '0';
        document.getElementById('start-screen-art').style.opacity = '1';
        document.getElementById('start-screen-label').style.opacity = '1';
        resetFeedback();
        button().disabled = false;
    }
    function show(onActivate) {
        reset();
        const options = { signal: events.signal };
        button().addEventListener('pointerdown', event => {
            if (event.isPrimary && event.button === 0 && root().dataset.phase === 'waiting') startFeedback();
        }, options);
        const cancelPress = () => {
            if (root().dataset.phase === 'waiting') resetFeedback();
        };
        button().addEventListener('pointercancel', cancelPress, options);
        button().addEventListener('pointerleave', event => {
            if (event.pointerType === 'mouse' && (event.buttons & 1)) cancelPress();
        }, options);
        button().addEventListener('contextmenu', cancelPress, options);
        button().addEventListener('click', async () => {
            if (root().dataset.phase !== 'waiting') return;
            startFeedback(); // 键盘激活没有 pointerdown，沿用同一段反馈。
            // 在第一个 await 前锁定；触摸合成 click 和连续点击均只触发一遍。
            root().dataset.phase = 'preparing';
            button().disabled = true;
            const owner = events;
            await prepare();
            if (owner.signal.aborted) return;
            onActivate();
        }, options);
        void prepare();
    }
    async function depart({ duration = 2200 } = {}) {
        animationRun?.abort();
        const run = animationRun = new AbortController();
        const el = root(), art = document.getElementById('start-screen-art');
        const label = document.getElementById('start-screen-label');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.dataset.phase = 'departing';
        el.dataset.startedAt = String(performance.now());
        const transitionTime = reduced ? 240 : duration;
        el.dataset.duration = String(transitionTime);
        try {
            await CoverTear.visibleTime(transitionTime, p => {
                const t = ease(p);
                label.style.opacity = String(1 - .5 * ease(p / .7));
                art.style.opacity = String(1 - t);
                el.dataset.progress = p.toFixed(4);
            }, run.signal);
            el.dataset.phase = 'complete';
            el.hidden = true;
            resetFeedback();
            events?.abort();
            document.getElementById('app').classList.remove('is-start-screen');
        } catch (error) { if (error.name !== 'AbortError') throw error; }
    }
    function cancel() {
        animationRun?.abort(); events?.abort();
        resetFeedback();
        root().hidden = true;
        document.getElementById('app').classList.remove('is-start-screen');
    }
    return { prepare, show, depart, cancel };
})();
