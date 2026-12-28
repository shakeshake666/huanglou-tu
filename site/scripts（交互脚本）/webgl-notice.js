(() => {
    const failed = '.model-load-note, .column-retry';
    let supported;
    const check = () => {
        if (supported !== undefined) return supported;
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        supported = !!gl;
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
        return supported;
    };
    const watch = new MutationObserver(() => {
        const retry = document.querySelector(failed);
        const album = document.querySelector('.album-page.show .album-model-space:not(:has(canvas))');
        if ((!retry && !album) || check()) return;
        const host = retry?.closest('.model-load-note, .column-loading') || album;
        if (!host || host.querySelector('[data-need-gl]')) return;
        const note = document.createElement('div'); note.dataset.needGl = '';
        note.style.cssText = 'font-size:clamp(14px,1.2cqw,24px);text-align:center;line-height:1.7;color:#4c4c37;padding:1em;background:#f7f1e4';
        note.textContent = '当前预览不支持 WebGL。请用开启图形加速的 Edge 或 Chrome 打开此地址，查看原版光影和旋转动画。';
        host.prepend(note);
    });
    watch.observe(document.getElementById('app'), {childList:true,subtree:true});
})();
