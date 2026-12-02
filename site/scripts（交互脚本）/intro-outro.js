/* 片尾末景、宣纸色云雾与搭建界面共用独立过渡层，不依赖已停止的视频。 */
const IntroOutro = (() => {
    let active;
    const ease = value => { const p = Math.max(0, Math.min(1, value)); return p * p * (3 - 2 * p); };
    function prepare(source, { live = false, crossfade = false } = {}) {
        active?.dispose();
        const root = document.getElementById('film-outro');
        const frame = document.getElementById('film-outro-frame');
        const mist = document.getElementById('film-outro-mist');
        frame.width = source.videoWidth || source.width;
        frame.height = source.videoHeight || source.height;
        const context = frame.getContext('2d', { alpha: false });
        const capture = () => {
            if (source.readyState !== undefined && source.readyState < 2) return;
            context.drawImage(source, 0, 0);
            root.dataset.frameTime = String(source.currentTime ?? source.dataset.mediaTime);
        };
        capture();
        frame.style.opacity = '1';
        root.hidden = false;
        root.dataset.phase = 'closing';
        root.dataset.startedAt = String(performance.now());
        root.dataset.cloudProgress = '0';
        root.dataset.frameTime = String(source.currentTime ?? source.dataset.mediaTime);
        root.dataset.source = source.id;
        root.dataset.paperColor = getComputedStyle(root).getPropertyValue('--c-paper-base').trim().toLowerCase();
        root.dataset.assemblyReady = 'false';
        root.dataset.mistColor = IntroMist.closingPaperColor;
        const fog = crossfade ? IntroMist.prepare(mist) : IntroMist.prepareClosing(mist);
        let disposed = false, renderer, progress = 0;
        fog?.draw(0);
        renderer = {
            get disposed() { return disposed; },
            get closingProgress() { return progress; },
            close(p) {
                if (disposed) return;
                progress = Math.max(0, Math.min(1, p));
                // 实时过渡期间持续更新底层视频画面。
                if (live && progress < 1) capture();
                fog?.draw(progress);
                root.dataset.cloudProgress = String(progress);
            },
            cover() {
                if (disposed) return;
                this.close(1);
                live = false;
                // 云雾完全不透明时移交画面；揭雾只露出搭建，旧末帧不再返回。
                frame.style.opacity = '0';
                root.dataset.phase = 'covered';
            },
            ready() { root.dataset.assemblyReady = 'true'; },
            dissolve(p) {
                if (disposed) return;
                root.dataset.phase = 'dissolving';
                root.dataset.dissolveProgress = String(p);
                if (crossfade) {
                    frame.style.opacity = String(1 - ease(p));
                    fog.draw(p);
                } else fog.reveal(p);
                root.dataset.cloudProgress = String(1 - ease(p));
            },
            complete() { if (disposed) return; root.dataset.phase = 'done'; this.dispose(); },
            dispose() {
                if (disposed) return;
                disposed = true; fog?.dispose();
                if (active === renderer) {
                    active = null;
                    root.hidden = true;
                    if (root.dataset.phase !== 'done') root.dataset.phase = 'cancelled';
                }
            }
        };
        active = renderer;
        return renderer;
    }
    // 初次模型渲染可能占用一整帧；按实际呈现的帧平滑揭雾，避免一次长帧吃完整段渐隐。
    function reveal(renderer, duration, signal) {
        return new Promise((resolve, reject) => {
            let elapsed = 0, previous = null, frameId = 0;
            const cleanup = () => {
                cancelAnimationFrame(frameId);
                document.removeEventListener('visibilitychange', reset);
                signal?.removeEventListener('abort', abort);
            };
            const reset = () => { previous = null; };
            const abort = () => { cleanup(); reject(new DOMException('Mist cancelled', 'AbortError')); };
            if (signal?.aborted || renderer.disposed) { abort(); return; }
            const frame = now => {
                if (renderer.disposed) { abort(); return; }
                if (!document.hidden) {
                    if (previous !== null) elapsed += Math.min(50, Math.max(0, now - previous));
                    previous = now;
                    try { renderer.dissolve(duration ? Math.min(1, elapsed / duration) : 1); }
                    catch (error) { cleanup(); reject(error); return; }
                } else { previous = null; }
                if (elapsed >= duration && !document.hidden) { cleanup(); resolve(); }
                else { frameId = requestAnimationFrame(frame); }
            };
            document.addEventListener('visibilitychange', reset);
            signal?.addEventListener('abort', abort, { once: true });
            frameId = requestAnimationFrame(frame);
        });
    }
    function stop() { active?.dispose(); }
    return { prepare, reveal, stop };
})();
