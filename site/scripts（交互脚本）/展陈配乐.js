// 《檐下秋水》只连接自有音轨，影片原声由 IntroFilm 独立管理。
const ExhibitScore = (() => {
    const app = document.getElementById('app');
    const base = new URL('../assets（媒体素材）/', document.currentScript.src);
    const tracks = new Map();
    const voices = new Set();
    let context, master, scene = 0, mode = 'quiet', revision = 0;
    const level = { '启卷': .45, '营造': .48, '归卷': .41 };
    const report = error => console.warn('展陈配乐暂不可用', error);
    function unlock() {
        try {
            if (!context) {
                context = new AudioContext();
                master = context.createGain();
                master.connect(context.destination);
                for (const name of Object.keys(level)) {
                    tracks.set(name, fetch(new URL('檐下秋水_' + name + '.mp3', base))
                        .then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })
                        .then(bytes => context.decodeAudioData(bytes)).catch(report));
                }
                if (mode === 'playing') cue(scene === 1 ? '启卷' : '营造');
            }
            if (context.state !== 'running' && !document.hidden) context.resume().catch(report);
        } catch (error) { report(error); }
    }
    function fade(seconds) {
        revision++;
        if (!context) return;
        const now = context.currentTime;
        for (const { source, gain } of voices) {
            gain.cancelScheduledValues(now);
            gain.setValueAtTime(gain.value, now);
            gain.linearRampToValueAtTime(0, now + seconds);
            source.stop(now + seconds);
        }
    }
    async function cue(name) {
        if (!context) return;
        const id = ++revision;
        const buffer = await tracks.get(name);
        if (id !== revision || !buffer) return;
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = name === '营造';
        const channel = context.createGain();
        const voice = { source, gain: channel.gain };
        source.connect(channel).connect(master);
        voices.add(voice);
        source.onended = () => {
            voices.delete(voice);
            source.disconnect();
            channel.disconnect();
        };
        const now = context.currentTime;
        master.gain.setValueAtTime(1, now);
        channel.gain.setValueAtTime(0, now);
        channel.gain.linearRampToValueAtTime(level[name], now + (source.loop ? 1.8 : .17));
        source.start();
    }
    function silence(state = 'film') {
        app.dataset.music = mode = state;
        if (master) master.gain.setValueAtTime(0, context.currentTime);
        fade(0);
    }
    function enter(number) {
        const keep = scene >= 2 && scene <= 5 && mode === 'playing';
        scene = number;
        if (number === 0 || number === 6) return silence(number ? 'film' : 'quiet');
        if (keep && number >= 2) return;
        fade(0);
        app.dataset.music = mode = 'playing';
        cue(number === 1 ? '启卷' : '营造').catch(report);
    }
    function finish(turnMs) {
        // 最后一件构件第二圈结束后还有淡出和一秒留白。
        const id = revision;
        const delay = Math.max(0, turnMs - 5600);
        const start = context?.currentTime;
        function check() {
            if (scene !== 5 || revision !== id || mode !== 'playing' || !context) return;
            if ((context.currentTime - start) * 1000 < delay) return requestAnimationFrame(check);
            fade(1.6);
            app.dataset.music = mode = 'cadence';
            cue('归卷').catch(report);
        }
        check();
    }
    for (const type of ['pointerdown', 'keydown', 'click']) document.addEventListener(type, unlock, true);
    document.addEventListener('visibilitychange', () => {
        if (context) (document.hidden ? context.suspend() : context.resume()).catch(report);
    });
    document.addEventListener('play', e => {
        if (e.target instanceof HTMLVideoElement && mode !== 'film') silence();
    }, true);
    return { enter, finish, silence, fade };
})();
