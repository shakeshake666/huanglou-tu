/* 固定花枝之下，前山、楼阁、远山与日轮依次升起。 */
const ScrollCover = (() => {
    const timing = { foreground: [0, 1550], tower: [1300, 1750], distance: [2800, 1900], title: [4700, 2350], details: [7050, 950], hold: 2400 };
    const buildTime = timing.details[0] + timing.details[1];
    const clamp = value => Math.min(1, Math.max(0, value));
    const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

    async function play(root, { signal, preview, onReady, clock }) {
        root.style.opacity = '1';
        root.dataset.coverPhase = 'loading';
        const stage = root.querySelector('#scroll-cover-stage');
        const reference = root.querySelector('#scroll-cover-reference');
        const canvas = root.querySelector('#scroll-cover-lettering');
        const fallback = root.querySelector('.scroll-cover-fallback');
        const images = [...root.querySelectorAll('img')];
        const loaded = await Promise.allSettled(images.map(image => image.decode()));
        signal.throwIfAborted();
        images.forEach((image, index) => {
            if (image === reference) return;
            image.hidden = loaded[index].status !== 'fulfilled';
            if (image.hidden) console.warn('Cover layer unavailable.', image.src);
        });

        let lettering;
        try { lettering = ScrollCoverLettering.create(canvas, reference); }
        catch (error) { console.warn('Cover lettering unavailable.', error); }
        canvas.hidden = !lettering;
        fallback.hidden = true;

        const layers = [
            [stage.querySelector('#scroll-cover-foreground'), timing.foreground, 5.6],
            [stage.querySelector('#scroll-cover-midground'), timing.tower, 5.3],
            [stage.querySelector('#scroll-cover-distance'), timing.distance, 6.5]
        ];
        const progress = (time, [start, duration]) => clamp((time - start) / duration);
        const draw = time => {
            for (const [layer, interval, rise] of layers) {
                const p = ease(progress(time, interval));
                layer.style.opacity = String(p);
                layer.style.transform = `translateY(${(1 - p) * rise}%)`;
            }
            const title = progress(time, timing.title);
            const details = progress(time, timing.details);
            lettering?.draw(title, details);
            if (!lettering) {
                fallback.hidden = !title;
                fallback.style.opacity = String(ease(title));
            }
            root.dataset.coverPhase = time < timing.tower[0] ? 'foreground'
                : time < timing.distance[0] ? 'midground'
                : time < timing.title[0] ? 'distance'
                : time < timing.details[0] ? 'lettering'
                : time < buildTime ? 'details' : 'holding';
            root.dataset.coverTime = String(Math.round(time));
        };

        try {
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
            await onReady?.();
            signal.throwIfAborted();
            if (!reduced) await clock(buildTime, (_, elapsed) => draw(Math.min(elapsed, buildTime)), signal);
            if (preview) return false;
            await clock(timing.hold, null, signal);
            return true;
        } finally { lettering?.dispose?.(); }
    }

    async function beginHandoff(root, { signal, clock }) {
        const canvas = document.getElementById('scroll-cover-mist');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const initialMist = .22;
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
            mist = IntroMist.prepare(canvas, { paper: true });
            if (!reduced) await clock(1150, p => mist.draw(initialMist * ease(p)), signal);
        } catch (error) {
            dispose();
            throw error;
        }
        return {
            reveal(progress) {
                root.style.opacity = String(1 - ease(progress / .28));
                if (!reduced) mist.draw(initialMist + (1 - initialMist) * progress);
                if (progress >= .28) root.dataset.coverPhase = 'done';
                if (progress >= 1) dispose();
            },
            dispose
        };
    }
    return { play, beginHandoff };
})();
