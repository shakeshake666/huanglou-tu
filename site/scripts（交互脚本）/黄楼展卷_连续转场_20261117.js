/* Live assembly → registered ink painting → right-to-left scroll → album.
   The tower and distant landscape are separate transparent, full-app layers.
   There is no video or baked screenshot in this transition. */
const ASSET_ROOT = new URL('../assets（媒体素材）/', import.meta.url);
const FILES = Object.freeze({
    tower: '黄楼展卷_工笔楼体_正面偏左_20261127.png',
    landscape: '黄楼展卷_江雾与花枝_20261127.png'
});
// Registration approved against the canonical live GLB capture. Apply this once,
// inside the compositor; the full-app output canvas has no CSS transform.
const PAINT_REGISTRATION = Object.freeze({ x: .15360, y: .09373, scaleX: .677, scaleY: .7028 });
const FINISHED_TOWER_SCALE = 1.25;
// Roof stays close to the reference framing while the foot of the platform
// moves down into the river mist. The same image transform applies to both layers.
const TOWER_ANCHOR = { x: .50, y: -.10 };
const clamp = p => Math.max(0, Math.min(1, p));
const ease = p => { const t = clamp(p); return t * t * (3 - 2 * t); };
const COPY = Object.freeze({
    right: ['楼宇已成，气象万千。', '这座名楼的营造之法，', '凝结着宋人的精妙巧思。'],
    left: ['请随我走近细观，', '看古人如何以木为媒。'],
    english: 'Follow me to observe closely, and behold how Song craftsmen made timber its frame and mortise-and-tenon joinery its spirit.'
});

const imagePromises = new Map();
function loadImage(file) {
    if (!imagePromises.has(file)) imagePromises.set(file, new Promise((resolve, reject) => {
        const image = new Image();
        image.decoding = 'async';
        image.onload = async () => {
            try { await image.decode(); } catch (_) { /* onload already confirmed usable pixels */ }
            image.onload = image.onerror = null;
            resolve(image);
        };
        image.onerror = () => { image.onload = image.onerror = null; imagePromises.delete(file); reject(new Error(`展卷图层未载入：${file}`)); };
        image.src = new URL(file, ASSET_ROOT).href;
    }));
    return imagePromises.get(file);
}

function abortable(promise, signal) {
    return new Promise((resolve, reject) => {
        const abort = () => { cleanup(); reject(new DOMException('Scroll cancelled', 'AbortError')); };
        const cleanup = () => signal?.removeEventListener('abort', abort);
        if (signal?.aborted) return abort();
        signal?.addEventListener('abort', abort, { once: true });
        promise.then(value => { cleanup(); resolve(value); }, error => { cleanup(); reject(error); });
    });
}

function decodeModelCapture(dataURL) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => { image.onload = image.onerror = null; resolve(image); };
        image.onerror = () => { image.onload = image.onerror = null; reject(new Error('实时楼体透明捕获未能解码')); };
        image.src = dataURL;
    });
}

// Cylinder rolls and paper are native SVG, independently animated behind the tower.
function roller(side) {
    return `<svg class="scroll-roller scroll-roller-${side}" viewBox="0 0 38 780" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="scroll-ivory-${side}"><stop stop-color="#a99775" stop-opacity=".55"/><stop offset=".23" stop-color="#f6efdd"/><stop offset=".55" stop-color="#fff9ea"/><stop offset=".88" stop-color="#d5c6a7"/><stop offset="1" stop-color="#b3a183" stop-opacity=".7"/></linearGradient>
        <linearGradient id="scroll-wood-${side}"><stop stop-color="#735330"/><stop offset=".48" stop-color="#e1c598"/><stop offset="1" stop-color="#7d5b37"/></linearGradient></defs>
        <rect x="11" y="2" width="16" height="776" rx="7" fill="url(#scroll-wood-${side})"/>
        <rect x="2" y="16" width="34" height="748" rx="16" fill="url(#scroll-ivory-${side})"/>
        <path d="M3 29 Q19 18 35 29 M3 751 Q19 762 35 751" fill="none" stroke="#b9a887" stroke-opacity=".65" stroke-width="1"/>
        <path d="M5 39 Q19 28 33 39 M5 741 Q19 752 33 741" fill="none" stroke="#fff9ea" stroke-opacity=".8" stroke-width="1"/>
        </svg>`;
}

export function preloadScroll() { return Promise.all(Object.values(FILES).map(loadImage)); }

export async function createScrollTransition({ view, signal, clock, scene = document.getElementById('scene-2') }) {
    if (!view || !clock) throw new Error('展卷需要实时拼装视图和可见时间时钟');
    const [towerSource, landscapeSource] = await abortable(preloadScroll(), signal);
    if (signal.aborted) throw new DOMException('Scroll cancelled', 'AbortError');
    const app = document.getElementById('app');
    document.getElementById('huanglou-scroll-transition')?.remove();
    const root = document.createElement('section');
    root.id = 'huanglou-scroll-transition';
    root.dataset.phase = 'ready';
    root.dataset.progress = '0';
    root.dataset.direction = 'right-to-left';
    root.setAttribute('aria-label', '黄楼合拢，化为工笔，画卷自右向左展开');
    root.innerHTML = `<div class="scroll-content">
        <div class="scroll-original-background landscape-paper" aria-hidden="true"></div>
        <img class="scroll-landscape" alt="" draggable="false">
        <div class="scroll-rear-reveal" aria-hidden="true">
            <svg class="scroll-sheet" viewBox="0 0 1600 900" preserveAspectRatio="none"><path d="M48 132 Q90 139 125 137 L1470 137 Q1515 139 1552 132 L1552 837 Q1510 846 1470 843 L125 843 Q85 846 48 837 Z" fill="none" stroke="#bca985" stroke-opacity=".32" stroke-width="1"/><path d="M54 136 Q90 144 125 142 H1470 Q1515 144 1546 136 M54 834 Q90 843 125 839 H1470 Q1515 843 1546 834" fill="none" stroke="#bca985" stroke-opacity=".27" stroke-width="1.2"/></svg>

        </div>
        <div class="scroll-rollers" aria-hidden="true">${roller('right')}${roller('left')}</div>
        <canvas class="scroll-painted-tower" role="img" aria-label="黄楼实时模型同姿态的工笔楼体"></canvas>
        <div class="scroll-copy scroll-copy-right" lang="zh-CN"></div>
        <div class="scroll-copy scroll-copy-left" lang="zh-CN"></div>
        <p class="scroll-english" lang="en"></p>
    </div><canvas class="scroll-paper-mist" aria-hidden="true"></canvas>`;
    const painted = root.querySelector('.scroll-painted-tower');
    const paintedContext = painted.getContext('2d', { alpha: true });
    const mixBuffer = document.createElement('canvas');
    const mixContext = mixBuffer.getContext('2d', { alpha: true });
    if (!paintedContext || !mixContext) throw new Error('楼体叠化画布不可用');
    // Keep the assembly's exact paper and local branch-softening gradients.
    // A plain image URL would subtly darken the upper right after the dissolve.
    const originalPaper = scene.querySelector(':scope > .landscape-paper');
    if (originalPaper) {
        const computed = getComputedStyle(originalPaper);
        const retainedPaper = root.querySelector('.scroll-original-background');
        for (const name of ['backgroundImage', 'backgroundSize', 'backgroundPosition',
            'backgroundRepeat', 'backgroundBlendMode', 'backgroundColor']) {
            retainedPaper.style[name] = computed[name];
        }
    }
    const landscape = root.querySelector('.scroll-landscape');
    landscape.src = landscapeSource.src;
    const columns = {};
    for (const side of ['right', 'left']) {
        const box = root.querySelector(`.scroll-copy-${side}`);
        columns[side] = COPY[side].map(text => {
            const column = document.createElement('p');
            column.textContent = text;
            box.appendChild(column);
            return column;
        });
    }
    root.querySelector('.scroll-english').textContent = COPY.english;
    app.appendChild(root);
    const previousUiOpacity = app.style.getPropertyValue('--scroll-ui-opacity');
    let disposed = false, fog = null, modelCapture = null, blend = 0, compositorReady = false;
    const resizePaint = () => {
        const rect = app.getBoundingClientRect();
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        const width = Math.max(1, Math.round(rect.width * dpr));
        const height = Math.max(1, Math.round(rect.height * dpr));
        if (painted.width !== width || painted.height !== height) {
            painted.width = mixBuffer.width = width;
            painted.height = mixBuffer.height = height;
        }
    };
    // source-over on two fading DOM elements loses 25% coverage at the midpoint.
    // Add premultiplied RGBA weights offscreen, then source-over the one result.
    const drawComposite = alpha => {
        if (disposed || !compositorReady) return;
        blend = clamp(alpha);
        resizePaint();
        const width = mixBuffer.width, height = mixBuffer.height;
        const zoom = 1 + (FINISHED_TOWER_SCALE - 1) * blend;
        const x = (1 - zoom) * TOWER_ANCHOR.x * width;
        const y = (1 - zoom) * TOWER_ANCHOR.y * height;
        mixContext.globalCompositeOperation = 'source-over';
        mixContext.globalAlpha = 1;
        mixContext.clearRect(0, 0, width, height);
        if (blend < 1 && modelCapture) {
            mixContext.globalAlpha = 1 - blend;
            mixContext.drawImage(modelCapture, x, y, zoom * width, zoom * height);
        }
        if (blend > 0) {
            mixContext.globalCompositeOperation = 'lighter';
            mixContext.globalAlpha = blend;
            mixContext.drawImage(towerSource,
                (x + zoom * PAINT_REGISTRATION.x * width), (y + zoom * PAINT_REGISTRATION.y * height),
                zoom * PAINT_REGISTRATION.scaleX * width, zoom * PAINT_REGISTRATION.scaleY * height);
        }
        mixContext.globalAlpha = 1;
        if (blend > 0) {
            mixContext.globalCompositeOperation = 'destination-in';
            const mistEdge = mixContext.createLinearGradient(0, height * .661, 0, height * .852);
            mistEdge.addColorStop(0, '#fff');
            mistEdge.addColorStop(.30, `rgba(255,255,255,${1 - .20 * blend})`);
            mistEdge.addColorStop(.64, `rgba(255,255,255,${1 - .76 * blend})`);
            mistEdge.addColorStop(.86, `rgba(255,255,255,${1 - .97 * blend})`);
            mistEdge.addColorStop(1, `rgba(255,255,255,${1 - blend})`);
            mixContext.fillStyle = mistEdge;
            mixContext.fillRect(0, 0, width, height);
        }
        mixContext.globalCompositeOperation = 'source-over';
        paintedContext.clearRect(0, 0, width, height);
        paintedContext.drawImage(mixBuffer, 0, 0);
        root.dataset.towerScale = String(zoom);
        root.dataset.paintOpacity = String(blend);
        root.dataset.modelOpacity = String(1 - blend);
    };
    const paintObserver = new ResizeObserver(() => { if (compositorReady && !disposed) drawComposite(blend); });
    paintObserver.observe(app);
    root.dataset.compositor = 'premultiplied-lighter';
    root.dataset.paintRegistration = JSON.stringify(PAINT_REGISTRATION);
    const assertActive = () => { if (disposed || signal.aborted) throw new DOMException('Scroll cancelled', 'AbortError'); };
    const phase = (name, progress) => { assertActive(); root.dataset.phase = name; root.dataset.progress = String(progress); };
    const writeColumns = (side, progress) => {
        const list = columns[side];
        list.forEach((column, index) => {
            const p = ease(clamp(progress * list.length - index));
            column.style.clipPath = `inset(0 0 ${(1 - p) * 100}% 0)`;
            column.style.opacity = String(ease(clamp(p * 4)));
        });
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = async () => {
        assertActive();
        app.classList.add('is-scroll-transition');
        app.style.setProperty('--scroll-ui-opacity', '1');
        scene.inert = true;
        phase('aligning', 0);
        // UI fade and the live camera alignment run together, in the same view.
        await view.prepareScrollPose({ duration: reduced ? 0 : 1600, signal,
            clock: (duration, draw, poseSignal) => clock(duration, p => {
                draw(p);
                app.style.setProperty('--scroll-ui-opacity', String(1 - ease(clamp(p / .58))));
                root.dataset.progress = String(.13 * p);
            }, poseSignal) });
        phase('aligned', .13);
        app.style.setProperty('--scroll-ui-opacity', '0');
        root.dataset.pose = JSON.stringify(view.cameraState);
        // Capture only this same, now aligned GLB. No UI or background enters the
        // buffer. Keep the original renderer visible until its p0 copy is ready.
        resizePaint();
        modelCapture = await abortable(decodeModelCapture(view.captureScrollFrame({
            width: painted.width, height: painted.height
        })), signal);
        assertActive();
        compositorReady = true;
        drawComposite(0);
        painted.style.opacity = '1';
        view.setScrollOpacity(0);
        view.setRendering(false);
        await clock(reduced ? 450 : 2400, p => {
            phase('dissolve', .13 + p * .10);
            drawComposite(ease(p));
        }, signal);
        drawComposite(1);
        root.querySelector('.scroll-original-background').style.opacity = '1';
        await clock(reduced ? 0 : 2450, p => {
            phase('unroll', .23 + .20 * p);
            const reveal = ease(p);
            const edge = 100 - 96.6 * reveal;
            root.style.setProperty('--scroll-edge', `${edge}%`);
            root.style.setProperty('--scroll-roll-opacity', String(ease(clamp(p * 4))));
            root.style.setProperty('--scroll-landscape-opacity', String(clamp(reveal * 3)));
            root.style.setProperty('--scroll-landscape-edge', `${100 * (1 - reveal)}%`);
            root.dataset.unrollProgress = String(p);
        }, signal);
        await clock(reduced ? 0 : 3000, p => {
            phase('right-copy', .43 + .14 * p);
            writeColumns('right', p);
        }, signal);
        await clock(reduced ? 0 : 2500, p => {
            phase('left-copy', .57 + .12 * p);
            writeColumns('left', p);
            root.querySelector('.scroll-english').style.opacity = String(ease(p));
        }, signal);
        await clock(reduced ? 3500 : 4200, p => {
            phase('hold', .69 + p * .20);
        }, signal);
        phase('held', .89);
    };
    const reveal = async () => {
        assertActive();
        app.classList.add('is-scroll-revealing');
        fog = typeof IntroMist !== 'undefined' ? IntroMist.prepare(root.querySelector('.scroll-paper-mist')) : null;
        await clock(reduced ? 350 : 1450, p => {
            phase('reveal', .89 + .11 * p);
            root.querySelector('.scroll-content').style.opacity = String(1 - ease(p));
            fog?.draw(p);
        }, signal);
        root.dataset.phase = 'done';
        root.dataset.progress = '1';
    };
    const dispose = () => {
        if (disposed) return;
        disposed = true;
        paintObserver.disconnect();
        modelCapture = null;
        mixBuffer.width = mixBuffer.height = 0;
        painted.width = painted.height = 0;
        fog?.dispose();
        root.remove();
        app.classList.remove('is-scroll-transition', 'is-scroll-revealing');
        if (previousUiOpacity) app.style.setProperty('--scroll-ui-opacity', previousUiOpacity);
        else app.style.removeProperty('--scroll-ui-opacity');
        scene.inert = false;
        signal.removeEventListener('abort', dispose);
    };
    signal.addEventListener('abort', dispose, { once: true });
    return { animate, reveal, dispose, get root() { return root; } };
}
