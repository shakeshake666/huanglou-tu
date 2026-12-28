import * as THREE from 'three';
import { GLTFLoader } from './vendor/three-0.161.0/examples/jsm/loaders/GLTFLoader.js';

const TAU = Math.PI * 2;
const ELEVATION = THREE.MathUtils.degToRad(12);
const EDGE_MARGIN = 0.04;
const FADE_OUT_MS = 900;
const clamp01 = value => Math.min(1, Math.max(0, value));
const ease = value => (1 - Math.cos(Math.PI * clamp01(value))) / 2;
const abortError = () => new DOMException('模型展示已结束。', 'AbortError');

function releaseModel(model, extraTextures = []) {
    if (!model) return;
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set(extraTextures);
    const images = new Set();
    model.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        const items = Array.isArray(object.material) ? object.material : [object.material];
        items.filter(Boolean).forEach(material => materials.add(material));
    });
    materials.forEach(material => {
        Object.values(material).forEach(value => {
            if (value?.isTexture) textures.add(value);
        });
        material.dispose();
    });
    textures.forEach(texture => {
        if (texture.image) images.add(texture.image);
        texture.dispose();
    });
    images.forEach(image => image.close?.());
    geometries.forEach(geometry => geometry.dispose());
}

/** Exact full-yaw projection envelope; calculated once, not on every frame/resize. */
function rotationEnvelope(model, centre, elevation = ELEVATION, distance = 0) {
    const vertex = new THREE.Vector3();
    const instanceMatrix = new THREE.Matrix4();
    const worldMatrix = new THREE.Matrix4();
    const sin = Math.sin(elevation);
    const cos = Math.cos(elevation);
    let radius = 0;
    let projectedMin = Infinity;
    let projectedMax = -Infinity;
    let sphereRadius = 0;
    let vertices = 0;

    model.traverse(object => {
        if (!object.isMesh || !object.geometry?.attributes.position) return;
        const position = object.geometry.attributes.position;
        const instances = object.isInstancedMesh ? object.count : 1;
        for (let instance = 0; instance < instances; instance += 1) {
            worldMatrix.copy(object.matrixWorld);
            if (object.isInstancedMesh) {
                object.getMatrixAt(instance, instanceMatrix);
                worldMatrix.multiply(instanceMatrix);
            }
            for (let index = 0; index < position.count; index += 1) {
                // Mesh.getVertexPosition includes morph targets and SkinnedMesh skinning.
                object.getVertexPosition(index, vertex);
                vertex.applyMatrix4(worldMatrix).sub(centre);
                const radial = Math.hypot(vertex.x, vertex.z);
                if (distance) {
                    // A vertex sweeps a horizontal circle. Project its two depth
                    // endpoints for Y and the tangent of that circle for X. This
                    // encloses the full turn without changing magnification per frame.
                    const depth = distance - sin * vertex.y;
                    const dz = cos * radial, dy = cos * vertex.y;
                    radius = Math.max(radius, distance * radial / Math.sqrt((depth - dz) * (depth + dz)));
                    const near = distance * (dy - sin * radial) / (depth - dz);
                    const far = distance * (dy + sin * radial) / (depth + dz);
                    projectedMin = Math.min(projectedMin, near, far);
                    projectedMax = Math.max(projectedMax, near, far);
                } else {
                    radius = Math.max(radius, radial);
                    projectedMin = Math.min(projectedMin, cos * vertex.y - sin * radial);
                    projectedMax = Math.max(projectedMax, cos * vertex.y + sin * radial);
                }
                sphereRadius = Math.max(sphereRadius, Math.hypot(radial, vertex.y));
                vertices += 1;
            }
        }
    });
    if (!vertices || !Number.isFinite(sphereRadius) || sphereRadius <= 0) {
        throw new Error('殿堂模型没有可显示的有效几何体。');
    }
    return { radius, projectedMin, projectedMax, sphereRadius, vertices };
}

/**
 * Load the textured, non-interactive hall inside an already positioned host.
 * Await the factory before starting the text, then call start(textDurationMs)
 * in the same task as the text animation. Both use performance.now(), including
 * time spent in a background tab, so their first-turn endpoints stay aligned.
 */
export async function createHallViewer(host, { signal, file = 'song-xieshan-hall.glb', label = '宋式重檐歇山顶殿堂', view = {}, materialPolicy = null } = {}) {
    const modelUrl = new URL(`../assets（媒体素材）/${file}`, import.meta.url);
    if (!(host instanceof HTMLElement)) throw new TypeError('模型展示区域不存在。');
    if (signal?.aborted) throw abortError();
    const initialYaw = Number.isFinite(view.yaw) ? view.yaw : 0;
    const elevation = Number.isFinite(view.elevation) ? Math.max(-Math.PI / 6, Math.min(Math.PI / 3, view.elevation)) : ELEVATION;
    const orientation = Array.isArray(view.orientation) && view.orientation.length === 3 && view.orientation.every(Number.isFinite) ? view.orientation : [0, 0, 0];
    const detailLighting = view.lighting === 'detail' || Boolean(materialPolicy);

    let disposed = false;
    let renderer = null;
    let model = null;
    let envelope = null;
    let resizeObserver = null;
    let frameId = 0;
    let animation = null;
    let finishing = null;
    let turnDurationMs = 0;
    let rejectFinish = null;
    let projectionBox = null;
    const detachedTextures = new Set();
    const playback = [];
    const record = event => { playback.push({ event, time: performance.now(), yaw: turntable.rotation.y }); host.dataset.playback = JSON.stringify(playback); };
    const request = new AbortController();
    const scene = new THREE.Scene();
    const turntable = new THREE.Group();
    scene.add(turntable);
    const perspective = view.projection === 'perspective';
    let orbitDistance = 0;
    const camera = perspective ? new THREE.PerspectiveCamera(32, 1, .01, 100) : new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
    const canvas = document.createElement('canvas');
    canvas.className = 'hall-model-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `${label}模型，自动旋转展示`);
    canvas.style.cssText = 'position:absolute;inset:0;display:block;width:100%;height:100%;max-width:100%;max-height:100%;pointer-events:none;opacity:0;clip-path:inset(0);';
    host.appendChild(canvas);
    host.setAttribute('aria-label', `${label}模型，自动旋转展示`);
    host.dataset.phase = 'loading';
    host.dataset.modelStatus = 'loading';
    host.dataset.modelFile = file;
    host.dataset.view = JSON.stringify({ initialYaw, elevation, orientation, detailLighting, projection: camera.type });
    host.dataset.yaw = String(initialYaw);
    host.dataset.progress = '0';

    function dispose() {
        if (disposed) return;
        disposed = true;
        request.abort();
        cancelAnimationFrame(frameId);
        animation = null;
        resizeObserver?.disconnect();
        window.removeEventListener('resize', resize);
        signal?.removeEventListener('abort', dispose);
        rejectFinish?.(abortError());
        rejectFinish = null;
        releaseModel(model, detachedTextures);
        renderer?.dispose();
        renderer?.forceContextLoss();
        canvas.remove();
        host.dataset.phase = 'disposed';
    }
    signal?.addEventListener('abort', dispose, { once: true });

    function render() {
        if (!disposed && renderer) {
            renderer.render(scene, camera);
            if (projectionBox) {
                turntable.updateMatrixWorld(true); camera.updateMatrixWorld(true);
                const size = renderer.getSize(new THREE.Vector2()), point = new THREE.Vector3();
                let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
                for (const x of [projectionBox.min.x, projectionBox.max.x]) for (const y of [projectionBox.min.y, projectionBox.max.y]) for (const z of [projectionBox.min.z, projectionBox.max.z]) {
                    point.set(x, y, z).applyMatrix4(turntable.matrixWorld).project(camera);
                    const px = (point.x + 1) * size.x / 2, py = (1 - point.y) * size.y / 2;
                    left = Math.min(left, px); right = Math.max(right, px);
                    top = Math.min(top, py); bottom = Math.max(bottom, py);
                }
                host.dataset.projectedBounds = JSON.stringify({ left, top, right, bottom, width: size.x, height: size.y,
                    conservative: true, method: 'centred model bounding-box corners', yaw: turntable.rotation.y });
            }
        }
    }

    function updateState(phase, yaw, progress, opacity) {
        turntable.rotation.y = initialYaw + yaw;
        canvas.style.opacity = String(clamp01(opacity));
        host.dataset.phase = phase;
        host.dataset.yaw = turntable.rotation.y.toFixed(7);
        host.dataset.turnYaw = yaw.toFixed(7);
        host.dataset.progress = clamp01(progress).toFixed(6);
    }

    function resize() {
        if (disposed || !renderer || !envelope) return;
        const width = host.clientWidth;
        const height = host.clientHeight;
        if (width <= 0 || height <= 0) return;
        const aspect = width / height;
        const modelWidth = envelope.radius * 2;
        const modelHeight = envelope.projectedMax - envelope.projectedMin;
        const visibleFraction = 1 - EDGE_MARGIN * 2;
        const viewHeight = Math.max(modelHeight, modelWidth / aspect) / visibleFraction;
        const viewWidth = viewHeight * aspect;
        const projectedCentre = (envelope.projectedMin + envelope.projectedMax) / 2;
        if (perspective) {
            camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(viewHeight / (2 * orbitDistance)));
            camera.aspect = aspect;
            // An off-axis frustum centers the projection without tilting the original view.
            camera.setViewOffset(width, height, 0, -projectedCentre * height / viewHeight, width, height);
        } else {
            camera.left = -viewWidth / 2;
            camera.right = viewWidth / 2;
            camera.top = projectedCentre + viewHeight / 2;
            camera.bottom = projectedCentre - viewHeight / 2;
        }
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(width, height, false);
        host.dataset.fit = JSON.stringify({
            width, height, margin: EDGE_MARGIN, vertices: envelope.vertices,
            horizontalOccupancy: modelWidth / viewWidth,
            verticalOccupancy: modelHeight / viewHeight,
            allAngles: true, worldToPixel: height / viewHeight, elevation,
            envelope: { radius: envelope.radius, projectedMin: envelope.projectedMin, projectedMax: envelope.projectedMax },
            cameraBounds: perspective ? { distance: orbitDistance, fov: camera.fov, near: camera.near, far: camera.far }
                : { left: camera.left, right: camera.right, top: camera.top, bottom: camera.bottom }
        });
        render();
    }

    function tick(now) {
        if (disposed || !animation) return;
        const current = animation;
        const elapsed = Math.max(0, now - current.startedAt);
        if (current.kind === 'reading') {
            const progress = clamp01(elapsed / current.duration);
            const rotating = clamp01((elapsed - current.fadeMs) / (current.duration - current.fadeMs));
            const opacity = ease(elapsed / current.fadeMs);
            const phase = elapsed < current.fadeMs ? 'reveal' : 'reading';
            updateState(progress === 1 ? 'reading-complete' : phase, TAU * ease(rotating), progress, opacity);
            if (progress === 1) { animation = null; record('first-turn-complete'); }
        } else {
            const progress = current.stopProgress ?? clamp01(elapsed / current.turnMs);
            const fadeStart = current.fadeStart ?? current.turnMs;
            const fadeProgress = clamp01((elapsed - fadeStart) / FADE_OUT_MS);
            const phase = elapsed < fadeStart ? 'second-turn' : 'fadeout';
            const angle = current.stopYaw ?? (TAU + TAU * ease(progress));
            updateState(fadeProgress === 1 ? 'complete' : phase, angle, progress, 1 - ease(fadeProgress));
            if (elapsed >= fadeStart && !current.fading) {
                current.fading = true;
                record(current.stopYaw == null ? 'second-turn-complete-crossfade-start' : 'second-turn-skipped-crossfade-start');
                current.onFade?.();
            }
            if (fadeProgress === 1) {
                animation = null;
                rejectFinish = null;
                record('fade-complete');
                current.resolve();
            }
        }
        render();
        if (animation) frameId = requestAnimationFrame(tick);
    }

    function start(durationMs) {
        if (disposed) throw abortError();
        if (!Number.isFinite(durationMs) || durationMs <= 0) throw new RangeError('文字展示时长必须大于 0。');
        if (finishing) throw new Error('模型已进入结束展示。');
        cancelAnimationFrame(frameId);
        animation = {
            kind: 'reading', startedAt: performance.now(), duration: durationMs,
            fadeMs: Math.min(800, durationMs / 4)
        };
        turnDurationMs = durationMs - animation.fadeMs;
        host.dataset.rotationDurationMs = String(turnDurationMs);
        updateState('reveal', 0, 0, 0);
        record('text-start');
        render();
        frameId = requestAnimationFrame(tick);
    }

    function skipTurn() {
        if (disposed || animation?.kind !== 'finishing' || animation.fading || animation.stopYaw != null) return;
        // Start the normal handoff at the visible angle. Do not snap to the front
        // or create a second animation, timer, or completion callback.
        animation.stopYaw = turntable.rotation.y - initialYaw;
        animation.stopProgress = Number(host.dataset.progress);
        animation.fadeStart = Math.max(0, performance.now() - animation.startedAt);
    }

    function finish({ onFade } = {}) {
        if (disposed) return Promise.reject(abortError());
        if (finishing) return finishing;
        cancelAnimationFrame(frameId);
        // The text callback can run before this frame's RAF; snap to its exact endpoint.
        updateState('second-turn', TAU, 0, 1);
        record('text-complete-second-turn-start');
        finishing = new Promise((resolve, reject) => {
            rejectFinish = reject;
            animation = { kind: 'finishing', startedAt: performance.now(), turnMs: turnDurationMs, onFade, fading: false, resolve };
            frameId = requestAnimationFrame(tick);
        });
        return finishing;
    }

    try {
        const response = await fetch(modelUrl, { signal: request.signal });
        if (!response.ok) throw new Error(`${label}模型读取失败（${response.status}）。`);
        const buffer = await response.arrayBuffer();
        if (disposed) throw abortError();
        const gltf = await new GLTFLoader().parseAsync(buffer, new URL('.', modelUrl).href);
        model = gltf.scene;
        if (disposed) {
            releaseModel(model, detachedTextures);
            model = null;
            throw abortError();
        }
        const materialSummary = [], seenMaterials = new Set();
        model.traverse(object => {
            if (!object.isMesh) return;
            const items = Array.isArray(object.material) ? object.material : [object.material];
            for (const material of items.filter(Boolean)) {
                if (seenMaterials.has(material)) continue;
                seenMaterials.add(material);
                const before = { metalness: material.metalness, roughness: material.roughness, colour: material.color?.toArray(),
                    baseColorMap: material.map?.name || (material.map ? 'embedded texture' : null), normalMap: material.normalMap?.name || (material.normalMap ? 'embedded texture' : null) };
                if (materialPolicy) {
                    if (materialPolicy.removeInvalidNormalMap === true && material.normalMap) {
                        detachedTextures.add(material.normalMap); material.normalMap = null;
                    }
                    if (Number.isFinite(materialPolicy.metalness) && typeof material.metalness === 'number') material.metalness = Math.max(0, Math.min(1, materialPolicy.metalness));
                    if (Number.isFinite(materialPolicy.minimumRoughness) && typeof material.roughness === 'number') material.roughness = Math.max(material.roughness, Math.min(1, Math.max(0, materialPolicy.minimumRoughness)));
                    if (Number.isFinite(materialPolicy.colourGain) && material.color) material.color.multiplyScalar(Math.max(.1, Math.min(3, materialPolicy.colourGain)));
                    material.needsUpdate = true;
                }
                materialSummary.push({ name: material.name, before, display: { metalness: material.metalness, roughness: material.roughness, colour: material.color?.toArray(),
                    baseColorMap: material.map?.name || (material.map ? 'embedded texture' : null), normalMap: material.normalMap?.name || (material.normalMap ? 'embedded texture' : null) },
                    baseColorMapRetained: material.map ? before.baseColorMap !== null : before.baseColorMap === null });
            }
        });
        host.dataset.materials = JSON.stringify({ sourceFileUnchanged: true, policy: materialPolicy, materials: materialSummary });
        // An optional exhibit wrapper can correct a source model's display axes
        // without overwriting any imported mesh, object or Blender transform.
        if (orientation.some(value => value !== 0)) {
            const oriented = new THREE.Group(); oriented.rotation.set(...orientation); oriented.add(model); model = oriented;
        }
        model.updateMatrixWorld(true);
        const sourceBounds = new THREE.Box3().setFromObject(model, true);
        const centre = sourceBounds.getCenter(new THREE.Vector3());
        orbitDistance = perspective ? sourceBounds.getSize(new THREE.Vector3()).length() * 1.85 : 0;
        envelope = rotationEnvelope(model, centre, elevation, orbitDistance);
        projectionBox = sourceBounds.clone().translate(centre.clone().negate());
        host.dataset.modelBounds = JSON.stringify({ centre: centre.toArray(), min: sourceBounds.min.toArray(), max: sourceBounds.max.toArray(),
            size: sourceBounds.getSize(new THREE.Vector3()).toArray() });
        // Keep every imported transform (including Blender's axis conversion) intact.
        const centring = new THREE.Group();
        centring.position.copy(centre).negate();
        centring.add(model);
        turntable.add(centring);

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        if (view.toneMapping === 'aces') {
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = Number.isFinite(view.exposure) ? Math.max(.1, Math.min(2, view.exposure)) : 1;
        }
        host.dataset.exposure = JSON.stringify({ toneMapping: view.toneMapping === 'aces' ? 'aces' : 'none', value: renderer.toneMappingExposure });
        renderer.setClearColor(0x000000, 0);
        scene.add(new THREE.HemisphereLight(0xfff7e8, 0x637166, 2.4));
        const key = new THREE.DirectionalLight(0xfff2db, 2.4);
        key.position.set(-2, 3, 4);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xd4e2e4, 1.1);
        fill.position.set(3, 1, -2);
        scene.add(fill);
        if (detailLighting) {
            scene.add(new THREE.AmbientLight(0xfffaf1, .35));
            const back = new THREE.DirectionalLight(0xfff5df, 1.15); back.position.set(-3, 2, -4); scene.add(back);
            const underside = new THREE.DirectionalLight(0xe7ede7, .55); underside.position.set(1, -3, 2); scene.add(underside);
        }
        const distance = orbitDistance || envelope.sphereRadius * 3;
        camera.position.set(0, Math.sin(elevation) * distance, Math.cos(elevation) * distance);
        camera.lookAt(0, 0, 0);
        camera.near = perspective ? distance - envelope.sphereRadius * 1.06 : envelope.sphereRadius * 0.01;
        camera.far = perspective ? distance + envelope.sphereRadius * 1.06 : envelope.sphereRadius * 6;
        camera.updateProjectionMatrix();
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
        window.addEventListener('resize', resize);
        updateState('ready', 0, 0, 0);
        host.dataset.modelStatus = 'ready';
        resize();
        return { ready: Promise.resolve(), start, finish, skipTurn, dispose };
    } catch (error) {
        dispose();
        if (error.name !== 'AbortError') {
            host.dataset.modelStatus = 'failed'; host.dataset.modelError = error.message;
        }
        throw error;
    }
}
