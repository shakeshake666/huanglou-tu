/* 云雾与原片从同一时刻开始；原声仅属于当前视频段。 */
const IntroFilm = (() => {
    let active = null, sequence = 0, preparationSequence = 0, configurationPromise;
    const configurationURL = new URL('../config（工程配置）/site.config.json', document.currentScript.src);
    const segments = {
        intro: { id: 'intro-film', config: 'introVideo', mist: 'film-mist' },
        assembly: { id: 'assembly-transition-film', config: 'assemblyTransitionVideo', mist: 'assembly-transition-mist' },
        ending: { id: 'ending-film', config: 'endingVideo', mist: 'ending-mist' },
    };
    const getVideo = (segment = 'intro') => document.getElementById(segments[segment].id);
    const getStage = (segment = 'intro') => document.getElementById(segments[segment].id + '-stage');
    const source = video => video.dataset.source || video.getAttribute('src') || '';
    const configuredSource = async (segment = 'intro') => {
        configurationPromise ||= fetch(configurationURL, { cache: 'no-store' }).then(async response => {
            if (!response.ok) throw new Error('Video configuration unavailable (' + response.status + ')');
            return response.json();
        }).catch(error => { configurationPromise = null; throw error; });
        const configuration = await configurationPromise;
        const key = segments[segment].config;
        const path = configuration[key]?.path;
        if (typeof path !== 'string' || !path.trim()) throw new Error(key + '.path is missing');
        return path.trim();
    };
    const restoreSource = video => {
        const saved = source(video);
        if (saved && video.getAttribute('src') !== saved) {
            video.setAttribute('src', saved);
            video.load();
        }
    };
    const useConfiguredSource = (video, path, segment = 'intro') => {
        video.dataset.source = path;
        getStage(segment).dataset.configuredSource = path;
        restoreSource(video);
    };
    const silence = video => {
        if (!video) return;
        video.pause();
        video.muted = false;
        video.volume = 0;
        if (video.hasAttribute('src')) {
            video.removeAttribute('src');
            video.load(); // 清空解码队列，片尾不会留下原声或被后台恢复。
        }
    };
    function stop(reason = 'stopped') {
        preparationSequence++;
        const activeSegment = active?.segment;
        active?.stop(reason);
        for (const segment of Object.keys(segments)) {
            if (segment !== activeSegment) silence(getVideo(segment));
        }
    }
    function prepareForCover() {
        stop('cover-reset');
        const preparation = preparationSequence;
        return configuredSource().then(path => {
            if (preparation !== preparationSequence) return;
            useConfiguredSource(getVideo(), path);
        });
    }
    async function preload(segment) {
        const preparation = preparationSequence;
        const path = await configuredSource(segment);
        const video = getVideo(segment);
        if (preparation === preparationSequence && video && active?.segment !== segment) useConfiguredSource(video, path, segment);
    }
    async function play({ signal, clock, segment = 'intro', onOpening, onClosing, onEnded }) {
        active?.stop('superseded');
        const stage = getStage(segment), video = getVideo(segment);
        const display = document.getElementById(video.id + '-canvas');
        const mist = segments[segment].mist ? document.getElementById(segments[segment].mist) : null;
        const assemblyTransition = segment === 'assembly';
        const paper = assemblyTransition ? document.getElementById('assembly-transition-paper') : null;
        const ease = t => t * t * (3 - 2 * t);
        const run = { id: ++sequence, segment, closed: false, finished: false, resume: false, attempts: 0, pendingPlay: null, events: new AbortController(), opening: new AbortController() };
        active = run;
        const owns = () => active === run && !run.closed && !signal.aborted;
        const abortError = () => new DOMException('Film cancelled', 'AbortError');
        const check = () => { if (!owns()) throw abortError(); };
        let mistRenderer, closingFrame = 0, closingAvailable = true, endCleanup = () => {};
        const onAbort = () => run.stop('aborted');
        run.stop = reason => {
            cancelAnimationFrame(closingFrame);
            closingFrame = 0;
            run.opening.abort();
            run.events.abort();
            signal.removeEventListener('abort', onAbort);
            run.resume = false;
            run.closed = true;
            endCleanup();
            if (active !== run) return;
            active = null;
            silence(video);
            stage.dataset.audio = 'stopped';
            stage.dataset.stopReason = reason;
            stage.dataset.mediaReleased = 'true';
            if (mist) mist.hidden = true;
            if (paper) paper.style.opacity = '0';
        };
        signal.addEventListener('abort', onAbort, { once: true });
        const waitForMedia = () => new Promise((resolve, reject) => {
            const names = ['loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough', 'seeked'];
            const cleanup = () => {
                clearTimeout(timeout);
                names.forEach(name => video.removeEventListener(name, ready));
                video.removeEventListener('error', fail);
                run.events.signal.removeEventListener('abort', abort);
            };
            const ready = () => { if (video.readyState >= 3 && !video.seeking) { cleanup(); resolve(); } };
            const fail = () => { cleanup(); reject(new Error('Original video unavailable (' + (video.error?.code || 'load') + ')')); };
            const abort = () => { cleanup(); reject(abortError()); };
            const timeout = assemblyTransition ? setTimeout(fail, 15000) : undefined;
            names.forEach(name => video.addEventListener(name, ready));
            video.addEventListener('error', fail, { once: true });
            run.events.signal.addEventListener('abort', abort, { once: true });
            if (video.error) fail(); else ready();
        });
        const requestPlayback = async () => {
            check();
            ExhibitScore.silence();
            if (run.finished || video.ended) throw abortError();
            video.muted = false; video.volume = 1;
            stage.dataset.playAttempts = String(++run.attempts);
            await video.play();
            check();
            if (run.finished) throw abortError();
            if (document.hidden) { video.pause(); run.resume = true; }
            stage.dataset.audio = 'original';
        };
        const waitForRetry = () => new Promise((resolve, reject) => {
            const abort = () => { clearTimeout(timer); reject(abortError()); };
            const timer = setTimeout(() => {
                run.events.signal.removeEventListener('abort', abort);
                resolve();
            }, 1000);
            run.events.signal.addEventListener('abort', abort, { once: true });
            if (run.events.signal.aborted) abort();
        });
        const startPlayback = () => {
            if (run.pendingPlay) return run.pendingPlay;
            const phaseBeforeRetry = stage.dataset.phase;
            run.pendingPlay = (async () => {
                while (true) {
                    check();
                    if (document.hidden) { await waitForRetry(); continue; }
                    try {
                        await requestPlayback();
                        stage.dataset.audioError = '';
                        stage.dataset.phase = ['playing', 'mist-playing'].includes(phaseBeforeRetry) ? phaseBeforeRetry : 'starting';
                        return;
                    } catch (error) {
                        check();
                        if (video.error || assemblyTransition) throw error;
                        // 许可由播放环境配置；程序自动重试，保留原声且不依赖任何点击。
                        stage.dataset.phase = error.name === 'NotAllowedError' ? 'waiting-autoplay' : 'retrying-playback';
                        stage.dataset.audio = error.name === 'NotAllowedError' ? 'browser-permission-required' : 'retrying-original';
                        stage.dataset.audioError = error.name;
                        await waitForRetry();
                    }
                }
            })().finally(() => { run.pendingPlay = null; });
            return run.pendingPlay;
        };
        try {
            check();
            stage.dataset.run = String(run.id);
            stage.dataset.phase = 'loading';
            stage.dataset.audio = 'preparing';
            stage.dataset.audioError = '';
            stage.dataset.error = '';
            stage.dataset.completion = '';
            stage.dataset.closingStartedAt = '';
            stage.dataset.closingProgress = '0';
            stage.dataset.stopReason = '';
            stage.dataset.mediaReleased = 'false';
            stage.dataset.playAttempts = '0';
            const path = await configuredSource(segment);
            check();
            useConfiguredSource(video, path, segment);
            video.pause(); video.muted = false; video.volume = 1; video.playbackRate = 1; video.loop = false;
            if (video.currentTime > 0) video.currentTime = 0;
            video.style.opacity = '0';
            if (display) { display.style.opacity = '0'; display.hidden = true; }
            if (mist) mist.hidden = true;
            await waitForMedia();
            check();
            stage.dataset.duration = String(video.duration);
            stage.dataset.resolution = video.videoWidth + 'x' + video.videoHeight;
            if (mist && (!onOpening || assemblyTransition)) {
                mist.hidden = false;
                mistRenderer = IntroMist.prepare(mist);
                mistRenderer.draw(.18);
            }
            const ended = new Promise((resolve, reject) => {
                const finish = event => {
                    if (!owns() || !video.ended || !event.isTrusted) return;
                    run.finished = true;
                    stage.dataset.completion = 'native-ended';
                    stage.dataset.endedTrusted = 'true';
                    stage.dataset.finishedAt = String(video.currentTime);
                    stage.dataset.played = JSON.stringify(Array.from({ length: video.played.length },
                        (_, i) => [video.played.start(i), video.played.end(i)]));
                    stage.dataset.audioDecodedBytes = String(video.webkitAudioDecodedByteCount || 0);
                    stage.dataset.phase = 'ended';
                    stage.dataset.endedAt = String(performance.now());
                    endCleanup();
                    // 同一个ended任务里保存末幅；卸载媒体前就挂上烟雾层。
                    try { onEnded?.(video); }
                    catch (error) { reject(error); }
                    finally { run.stop('ended'); }
                    resolve(true);
                };
                const fail = () => { endCleanup(); reject(new Error('Original video playback failed (' + (video.error?.code || 'decode') + ')')); };
                const abort = () => { endCleanup(); reject(abortError()); };
                endCleanup = () => {
                    video.removeEventListener('ended', finish); video.removeEventListener('error', fail);
                    run.events.signal.removeEventListener('abort', abort);
                };
                video.addEventListener('ended', finish, { once: true });
                video.addEventListener('error', fail, { once: true });
                run.events.signal.addEventListener('abort', abort, { once: true });
            });
            ended.catch(() => {});
            document.addEventListener('visibilitychange', () => {
                if (!owns() || run.finished || video.ended) return;
                if (document.hidden) {
                    run.resume = !video.paused;
                    video.pause();
                } else if (run.resume) {
                    run.resume = false;
                    startPlayback().catch(error => { if (error.name !== 'AbortError') console.warn('Original audio resume unavailable.', error); });
                }
            }, { signal: run.events.signal });
            // 原片在烟雾第一刻就推进，开场不再等待静止首帧。
            await startPlayback();
            check();
            const closingLead = matchMedia('(prefers-reduced-motion: reduce)').matches ? .18 : 1.6;
            const watchClosing = () => {
                closingFrame = 0;
                if (!owns() || run.finished) return;
                if (onClosing && closingAvailable && Number.isFinite(video.duration)) {
                    const start = Math.max(0, video.duration - closingLead);
                    const progress = Math.min(1, Math.max(0, (video.currentTime - start) / closingLead));
                    if (progress > 0) {
                        stage.dataset.closingStartedAt ||= String(video.currentTime);
                        stage.dataset.closingProgress = String(progress);
                        try { onClosing(video, progress); }
                        catch (error) {
                            closingAvailable = false;
                            console.warn('Paper mist preparation unavailable.', error);
                        }
                    }
                }
                closingFrame = requestAnimationFrame(watchClosing);
            };
            if (onClosing) closingFrame = requestAnimationFrame(watchClosing);
            stage.dataset.phase = 'mist-playing';
            stage.dataset.mistStartedAt = String(video.currentTime);
            const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
            await clock(reduced ? 0 : assemblyTransition ? 950 : 4400, p => {
                check();
                mistRenderer?.draw(.18 + .82 * p);
                if (paper) paper.style.opacity = String(ease(Math.min(1, p / .42)));
                const t = assemblyTransition ? (p - .42) / .58 : (p + .03) / .18;
                video.style.opacity = String(ease(Math.min(1, Math.max(0, t))));
                onOpening?.(p, Boolean(paper) && p >= .42);
                stage.dataset.mistVideoTime = String(video.currentTime);
            }, run.opening.signal);
            check();
            mistRenderer?.dispose(); mistRenderer = null;
            if (mist) mist.hidden = true;
            video.style.opacity = '1';
            stage.dataset.phase = 'playing';
            return await ended;
        } catch (error) {
            if (run.finished && stage.dataset.completion === 'native-ended' && error.name === 'AbortError') return true;
            if (error.name !== 'AbortError') {
                stage.dataset.phase = 'error';
                stage.dataset.error = error.message;
                console.warn('Intro film unavailable.', error);
            }
            return false;
        } finally {
            mistRenderer?.dispose();
            endCleanup();
            if (active === run) run.stop(run.finished ? 'ended' : 'exit');
            else { run.events.abort(); signal.removeEventListener('abort', onAbort); }
        }
    }
    return { play, stop, prepareForCover, preload, preloadEnding: () => preload('ending') };
})();
