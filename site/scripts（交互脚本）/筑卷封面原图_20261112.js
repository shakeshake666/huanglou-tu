/* 原画局部修补后分层显现，两侧桂花沿画边向内展开。 */
const ScrollCover = (() => {
    const width = 1672;
    const height = 941;
    const foregroundShape = 'M-80 461 C92 457 145 503 208 563 C278 620 340 707 439 771 C504 809 612 847 746 865 C850 884 973 909 1090 1000 H-80Z';
    const towerShape = 'M545 447 C588 430 641 410 677 392 L728 348 L780 347 L775 311 L792 286 L821 271 L835 228 L855 221 L943 238 L992 270 L1008 326 L986 356 L1041 362 L1078 388 L1121 410 L1149 437 L1207 459 L1261 493 L1325 555 C1204 594 1155 557 1053 556 L878 536 L732 539 L615 553 L504 561 L478 523Z';
    const blankCorners = [
        { outline: 'M-100 -100 H602 V272 C478 312 243 290 -100 270Z', offsetX: -620 },
        { outline: 'M1772 602 H1351 C1320 645 1324 712 1232 756 L1090 825 V1041 H1772Z', offsetX: 620 },
        { outline: 'M1230 254 H1290 V308 H1230Z', offsetX: 68 }
    ];
    const repairCorners = [
        'M-100 -100 H576 V146 C600 168 616 202 616 244 L582 279 C474 277 403 251 326 236 C206 225 65 199 -100 185Z',
        'M1609 608 H1772 V883 C1654 884 1536 895 1471 880 C1453 866 1439 823 1409 793 L1422 708 L1497 686 C1532 663 1580 661 1609 608Z',
        'M1097 1041 V907 C1123 877 1168 842 1206 821 C1249 821 1296 850 1325 871 L1350 882 L1354 909 L1425 920 L1440 1041Z'
    ];
    const peachPetals = [
        [69, 227, 23], [412, 251, 13], [435, 29, 19], [548, 171, 14],
        [541, 233, 13], [556, 247, 19], [1104, 266, 16], [1263, 281, 17],
        [1171, 365, 15], [1430, 668, 21], [1375, 750, 16], [1322, 767, 17], [1246, 793, 14]
    ];
    const repairShape = repairCorners.join(' ') + peachPetals.map(([x, y, radius]) => {
        const r = radius + 8;
        return ` M${x - r} ${y} a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 ${-2 * r} 0 Z`;
    }).join('');
    const timing = {
        foreground: [0, 860],
        branches: [0, 1540],
        tower: [285, 970],
        distance: [640, 1060],
        title: [1630, 1000],
        details: [2630, 410],
        exact: [2960, 200],
        hold: 1500
    };
    const buildTime = timing.exact[0] + timing.exact[1];
    const clamp = value => Math.min(1, Math.max(0, value));
    const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
    const phaseProgress = (time, [start, duration]) => clamp((time - start) / duration);

    function sizeCanvas(canvas) {
        canvas.width = width;
        canvas.height = height;
        return canvas.getContext('2d');
    }

    function preparePatch(canvas, source, outline, feather, offsetX = 0) {
        const context = sizeCanvas(canvas);
        context.filter = `blur(${feather}px)`;
        context.fill(new Path2D(outline));
        context.filter = 'none';
        context.globalCompositeOperation = 'source-in';
        context.drawImage(source, offsetX, 0);
        context.globalCompositeOperation = 'source-over';
    }

    function preparePaper(canvas, source) {
        const context = sizeCanvas(canvas);
        context.drawImage(source, 0, 0, width, height);
        const patch = document.createElement('canvas');
        // 用同一张纸的留白延展纹理，保留无花枝的封面首帧。
        for (const { outline, offsetX } of blankCorners) {
            preparePatch(patch, source, outline, 12, offsetX);
            context.drawImage(patch, 0, 0);
        }
    }

    function prepareReference(canvas, original, repair) {
        const context = sizeCanvas(canvas);
        context.drawImage(original, 0, 0, width, height);
        const patch = document.createElement('canvas');
        preparePatch(patch, repair, repairShape, 6);
        context.drawImage(patch, 0, 0);
    }

    function drawBranches(branches, progress) {
        const reach = ease(progress);
        for (const branch of branches) {
            branch.style.opacity = String(ease(progress / .23));
            branch.style.setProperty('--branch-edge', `${-9 + 121 * reach}%`);
            branch.style.transform = progress < 1 ? `scale(${.88 + .12 * reach})` : '';
        }
    }

    function prepareEnglishTitle(root) {
        const title = root.querySelector('#scroll-cover-english-name').textContent.trim();
        const letters = Array.from(title, letter => {
            const span = document.createElement('span');
            span.textContent = letter;
            return span;
        });
        root.querySelector('#scroll-cover-english-line').replaceChildren(...letters);
        const glyphs = letters.filter(span => span.textContent !== ' ');
        let lastProgress;
        return progress => {
            if (progress === lastProgress) return;
            lastProgress = progress;
            glyphs.forEach((span, index) => {
                span.style.opacity = String(ease((progress - index * .027) / .57));
            });
        };
    }

    async function play(root, { signal, preview, onReady, clock }) {
        root.style.opacity = '1';
        root.dataset.coverPhase = 'loading';
        const reference = root.querySelector('#scroll-cover-reference');
        const original = root.querySelector('#scroll-cover-original');
        const repair = root.querySelector('#scroll-cover-repair');
        const paper = root.querySelector('#scroll-cover-paper');
        const paperSource = root.querySelector('#scroll-cover-paper-source');
        const branches = [...root.querySelectorAll('.scroll-cover-branch')];
        const lettering = root.querySelector('#scroll-cover-lettering');
        const foreground = root.querySelector('#scroll-cover-foreground');
        const tower = root.querySelector('#scroll-cover-midground');
        const distance = root.querySelector('#scroll-cover-distance');
        const drawEnglishTitle = prepareEnglishTitle(root);
        drawEnglishTitle(0);
        reference.style.opacity = '0';
        for (const layer of [foreground, tower, distance]) layer.style.opacity = '0';
        drawBranches(branches, 0);
        sizeCanvas(paper)?.clearRect(0, 0, width, height);
        sizeCanvas(lettering)?.clearRect(0, 0, width, height);
        await Promise.all([original, repair, paperSource, ...branches.map(branch => branch.firstElementChild)]
            .map(image => image.decode()));
        signal.throwIfAborted();

        let ink;
        let referenceReady = false;
        try {
            preparePaper(paper, paperSource);
            prepareReference(reference, original, repair);
            ink = ReferenceCoverInk.create(lettering, original);
            const scenery = sizeCanvas(distance);
            scenery.drawImage(reference, 0, 0, width, height);
            ink.eraseFrom(scenery);
            ink.finishReference(reference.getContext('2d'), distance);
            referenceReady = true;
            preparePatch(foreground, distance, foregroundShape, 20);
            preparePatch(tower, distance, towerShape, 12);
        } catch (error) {
            if (!referenceReady) throw error;
            console.warn('Cover animation unavailable. Showing the assembled cover.', error);
            reference.style.opacity = '1';
            drawEnglishTitle(1);
            drawBranches(branches, 1);
            await onReady?.();
            if (preview) return false;
            await clock(timing.hold, null, signal);
            return true;
        }

        const layers = [
            { element: foreground, interval: timing.foreground, edge: [90, 35], travel: 1.6 },
            { element: tower, interval: timing.tower, edge: [58, 11], travel: 2 },
            { element: distance, interval: timing.distance, edge: [80, -18], travel: 0 }
        ];
        let branchProgress = 0;
        const draw = time => {
            for (const layer of layers) {
                const { element, interval, edge, travel } = layer;
                const p = phaseProgress(time, interval);
                if (p === layer.progress) continue;
                layer.progress = p;
                const rise = ease(p);
                element.style.opacity = String(rise);
                element.style.setProperty('--mist-edge', `${edge[0] + (edge[1] - edge[0]) * rise}%`);
                element.style.transform = `translateY(${(1 - rise) * travel}%)`;
            }
            const growth = phaseProgress(time, timing.branches);
            if (growth !== branchProgress) {
                branchProgress = growth;
                drawBranches(branches, growth);
            }
            const title = phaseProgress(time, timing.title);
            const details = phaseProgress(time, timing.details);
            ink.draw(title, details);
            drawEnglishTitle(title);
            reference.style.opacity = String(ease(phaseProgress(time, timing.exact)));
            root.dataset.coverPhase = time < timing.tower[0] ? 'foreground'
                : time < timing.distance[0] ? 'midground'
                : time < timing.title[0] ? 'distance'
                : time < timing.details[0] ? 'lettering'
                : time < buildTime ? 'details' : 'holding';
            root.dataset.coverTime = String(Math.round(time));
        };

        const query = new URLSearchParams(location.search);
        const requestedTime = query.get('coverTime');
        const requestedFrame = query.get('coverFrame');
        if (preview && (requestedTime !== null || requestedFrame !== null)) {
            const time = requestedTime !== null ? Number(requestedTime) : Number(requestedFrame) * buildTime;
            draw(Number.isFinite(time) ? Math.max(0, Math.min(buildTime, time)) : buildTime);
            root.dataset.coverPhase = 'inspection';
            await onReady?.();
            return false;
        }
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        draw(reduced ? buildTime : 0);
        await Promise.all([
            onReady?.(),
            reduced ? undefined : clock(buildTime, (_, elapsed) => draw(Math.min(elapsed, buildTime)), signal)
        ]);
        signal.throwIfAborted();
        if (preview) return false;
        await clock(timing.hold, null, signal);
        return true;
    }

    async function beginHandoff(root, { signal, clock }) {
        const canvas = document.getElementById('scroll-cover-mist');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const initialMist = .2;
        canvas.hidden = false;
        root.dataset.coverPhase = 'mist';
        let mist;
        let disposed = false;
        const dispose = () => {
            if (disposed) return;
            disposed = true;
            mist?.dispose();
            canvas.hidden = true;
            root.style.display = 'none';
        };
        try {
            mist = IntroMist.prepare(canvas);
            if (!reduced) await clock(440, p => mist.draw(initialMist * ease(p)), signal);
        } catch (error) {
            dispose();
            throw error;
        }
        return {
            reveal(progress) {
                root.style.opacity = String(1 - ease(progress / .22));
                if (!reduced) mist.draw(initialMist + (1 - initialMist) * clamp(progress / .56));
                if (progress >= .22) root.dataset.coverPhase = 'done';
                if (progress >= .56) dispose();
            },
            dispose
        };
    }
    return { play, beginHandoff };
})();
