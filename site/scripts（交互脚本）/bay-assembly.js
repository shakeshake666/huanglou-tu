import { readTimber } from './timber-assets.js?v=20261229';
import * as THREE from 'three';
import { loadColumnMetadata } from './catalog-metadata.js';
export { loadColumnMetadata };
import { createPlacementLayer } from './column-placement.js?v=20261229-rig';
import { planCompactExplosion } from './bay-explosion.js';
import { GLTFLoader } from './vendor/three-0.161.0/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from './vendor/three-0.161.0/examples/jsm/environments/RoomEnvironment.js';

// Reuse the global stylesheet when the page already links it.
if (!document.querySelector('link[rel="stylesheet"][href*="pointer-fix.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('../styles（界面样式）/pointer-fix.css?v=20261228', import.meta.url).href;
    document.head.append(link);
}

const asset = name => new URL(`../assets（媒体素材）/${name}`, import.meta.url);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => (1 - Math.cos(Math.PI * clamp(t, 0, 1))) / 2;
const aborted = () => new DOMException('展示已结束', 'AbortError');

// The layout is deliberately independent of Three.js so the same plan can be
// verified against the original GLB's transformed vertices without a renderer.
function planVerticalExplosion(input) {
    const baseMin = [0, 1, 2].map(axis => Math.min(...input.map(entry => entry.min[axis])));
    const baseMax = [0, 1, 2].map(axis => Math.max(...input.map(entry => entry.max[axis])));
    const baseSize = baseMax.map((value, axis) => value - baseMin[axis]);
    const gap = baseSize[1] * .026;
    const entries = input.map(entry => ({ ...entry, midpointY: (entry.min[1] + entry.max[1]) / 2 }))
        .sort((a, b) => a.midpointY - b.midpointY || a.id.localeCompare(b.id));
    const axisGap = (a, b, axis) => Math.max(0, a.min[axis] - b.max[axis], b.min[axis] - a.max[axis]);
    const conflicts = [];
    let band = -1, bandStart = -Infinity;
    for (let index = 0; index < entries.length; index += 1) {
        const entry = entries[index];
        if (entry.midpointY - bandStart > baseSize[1] * .06) { band += 1; bandStart = entry.midpointY; }
        entry.band = band;
        let bottom = entry.min[1];
        // Preserve original layer order, but only lift above earlier timbers
        // whose X/Z footprints can touch. Separate mirrors share a Y level.
        // This includes long inclined members, not only short horizontal arms.
        for (const previous of entries.slice(0, index)) {
            if (axisGap(entry, previous, 0) >= gap || axisGap(entry, previous, 2) >= gap) continue;
            bottom = Math.max(bottom, previous.top + gap);
            conflicts.push([previous.id, entry.id]);
        }
        entry.bottom = bottom;
        entry.top = bottom + entry.max[1] - entry.min[1];
        entry.offsetY = bottom - entry.min[1];
    }
    const low = Math.min(...entries.map(entry => entry.bottom)), high = Math.max(...entries.map(entry => entry.top));
    const centreShift = (low + high - baseMin[1] - baseMax[1]) / 2;
    const tiers = [];
    const groups = entries.map(entry => {
        entry.offsetY -= centreShift;
        let tier = tiers.findIndex(value => Math.abs(value - entry.bottom) < gap * .01);
        if (tier < 0) { tier = tiers.length; tiers.push(entry.bottom); }
        return { id: entry.id, groupId: entry.groupId, band: entry.band, tier,
            base: { min: entry.min, max: entry.max }, targetOffset: [0, entry.offsetY, 0],
            expanded: { min: entry.min.map((value, axis) => value + (axis === 1 ? entry.offsetY : 0)),
                max: entry.max.map((value, axis) => value + (axis === 1 ? entry.offsetY : 0)) } };
    });
    let minimumClearance = Infinity;
    for (let index = 0; index < groups.length; index += 1) {
        for (const previous of groups.slice(0, index)) {
            const distance = Math.hypot(...[0, 1, 2].map(axis => axisGap(groups[index].expanded, previous.expanded, axis)));
            minimumClearance = Math.min(minimumClearance, distance);
        }
    }
    if (!(minimumClearance >= gap - 1e-7)) throw new Error('逐件爆炸布局仍有接触的木件。');
    return { coordinateSystem: 'rig-local before rotation', strategy: 'per-physical-member XZ-conflict constrained vertical separation',
        gap, minimumClearance, bandCount: band + 1, verticalTierCount: tiers.length,
        baseWidth: baseSize[0], baseHeight: baseSize[1], baseDepth: baseSize[2], expandedHeight: high - low,
        maxHorizontalDisplacement: 0, independentPhysicalNodes: groups.length, conflictPairCount: conflicts.length, groups };
}

function litScene() {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xfff8ee, 0xa7a292, 1.25));
    scene.add(new THREE.AmbientLight(0xffffff, .45));
    const key = new THREE.DirectionalLight(0xfff3de, 3);
    key.position.set(-3, 5, 6); scene.add(key);
    const fill = new THREE.DirectionalLight(0xe4edf2, 1.15);
    fill.position.set(4, 2, 3); scene.add(fill);
    const back = new THREE.DirectionalLight(0xfff8ec, 1.3);
    back.position.set(-2, 3, -5); scene.add(back);
    const underside = new THREE.DirectionalLight(0xf1eee3, .7);
    underside.position.set(0, -4, 2); scene.add(underside);
    return scene;
}

export async function createColumnAssembly(workspace, { signal, index = 0, metadata: suppliedMetadata, continueHost, onPart, onPhase, onComplete } = {}) {
    if (signal?.aborted) throw aborted();
    const events = new AbortController();
    let disposed = false, renderer, source, environmentTarget, raf = 0, observer, drag = null, orbit = null;
    let stage, build, rack, canvas, feedback, drawing, caption, next, placementLayer;
    let groups = [], parts = [], thumbnails = [], placed = 0, phase = 'loading';
    let yaw = -.55, pitch = .3, spread = 0, travel = 0, referenceReveal = 0, animation = null;
    let assembledRadius = 1, expandedRadius = 1, radius = 1;
    let assembledOrbitBounds, expandedOrbitBounds;
    let assemblyFraming = null, framingFrame = 0, renderFrame = 0;
    let location = {}, renderDpr = Math.min(devicePixelRatio || 1, 1.5);
    let outlineMaterial;
    const bearingPoint = new THREE.Vector3();
    const phaseHistory = [];
    const explodedPitch = .16;
    const meshes = [], geometries = new Set(), materials = new Set(), textures = new Set();
    const displayMaterials = new Map();
    const scene = litScene(), rig = new THREE.Group(); scene.add(rig);
    const maximumPitch = Math.PI / 6, frameFill = .92;
    const perspective = new THREE.PerspectiveCamera(24, 1, .1, 100);
    const tangent = Math.tan(THREE.MathUtils.degToRad(perspective.fov / 2));
    const orthographic = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 100);
    let camera = perspective;
    const center = new THREE.Vector3();
    const request = new AbortController();
    const setPhase = value => {
        phase = value; stage.dataset.phase = value;
        phaseHistory.push({ phase: value, time: performance.now() });
        stage.dataset.phaseHistory = JSON.stringify(phaseHistory);
        onPhase?.(value);
    };
    function sync() {
        stage.dataset.current = String(placed); stage.dataset.placed = String(placed);
        stage.dataset.yaw = yaw.toFixed(7); stage.dataset.pitch = pitch.toFixed(7);
    }
    function dispose() {
        if (disposed) return;
        disposed = true; request.abort(); events.abort(); cancelAnimationFrame(raf); cancelAnimationFrame(framingFrame); cancelAnimationFrame(renderFrame);
        observer?.disconnect(); signal?.removeEventListener('abort', dispose);
        if (stage) stage.dataset.phase = 'disposed';
        drag = null; orbit = null; animation = null;
        geometries.forEach(g => g.dispose());
        materials.forEach(m => m.dispose());
        textures.forEach(t => { t.image?.close?.(); t.dispose(); });
        scene.environment = null;
        thumbnails.forEach(item => { item.scene.environment = null; });
        environmentTarget?.dispose();
        renderer?.dispose(); renderer?.forceContextLoss?.();
        next?.remove();
        placementLayer?.dispose();
        canvas?.remove(); stage?.remove();
    }
    signal?.addEventListener('abort', dispose, { once: true });
    try {
        const metadata = suppliedMetadata || await loadColumnMetadata({ signal: request.signal, index });
        location = { ...(metadata.location || {}) };
        const dense = metadata.chapterIndex > 0;
        if (dense) {
            yaw = metadata.chapterIndex === 1 ? 1.1 : 1.16;
            pitch = .32;
        }
        const gltf = await readTimber(metadata, request.signal, buffer => new GLTFLoader().parseAsync(buffer,asset('').href));
        source = gltf.scene;
        source.updateMatrixWorld(true);
        source.traverse(obj => {
            if (!obj.isMesh) return;
            geometries.add(obj.geometry);
            (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => {
                materials.add(m); Object.values(m).forEach(v => { if (v?.isTexture) textures.add(v); });
            });
        });
        if (disposed) {
            geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose());
            textures.forEach(t => { t.image?.close?.(); t.dispose(); });
            throw aborted();
        }
        const displayMaterial = original => {
            if (displayMaterials.has(original)) return displayMaterials.get(original);
            const material = original.clone();
            // The source uses a brown colour image as a tangent normal map and defaults to metal.
            // Correct only the exhibit material; retain the original GLB, UVs and wood colour map.
            const policy = metadata.materialDisplay || {};
            if (policy.removeInvalidNormalMap === true) material.normalMap = null;
            material.metalness = policy.metalness ?? 0;
            material.roughness = Math.max(.6, material.roughness);
            material.color.multiplyScalar(policy.colourGain ?? 1.45);
            material.envMapIntensity = .65;
            material.transparent = false; material.opacity = 1; material.depthWrite = true;
            material.needsUpdate = true;
            materials.add(material); displayMaterials.set(original, material);
            return material;
        };
        const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x6b4b32, transparent: true, opacity: .22, depthWrite: false });
        outlineMaterial = edgeMaterial;
        materials.add(edgeMaterial);
        new THREE.Box3().setFromObject(source, true).getCenter(center);
        // Keep caller-owned metadata reusable across chapters, retries and aborts.
        groups = metadata.groups.map(group => ({ ...group, meshes: [] })).sort((a, b) => a.order - b.order);
        const assignedMeshes = new Set();
        for (const group of groups) {
            for (const name of group.nodeNames) {
                const node = source.getObjectByName(name);
                if (!node) throw new Error(`斗拱构件缺失：${name}`);
                const originals = [];
                node.traverse(original => { if (original.isMesh) originals.push(original); });
                if (!originals.length) throw new Error(`斗拱构件没有几何：${name}`);
                for (const original of originals) {
                    if (assignedMeshes.has(original)) throw new Error(`斗拱构件重复分组：${name}`);
                    assignedMeshes.add(original);
                    const geometry = original.geometry.clone().applyMatrix4(original.matrixWorld).translate(-center.x, -center.y, -center.z);
                    if (original.matrixWorld.determinant() < 0 && geometry.index) {
                        const ix = geometry.index.array;
                        for (let j = 0; j < ix.length; j += 3) [ix[j+1],ix[j+2]] = [ix[j+2],ix[j+1]];
                    }
                    geometries.add(geometry); geometry.computeBoundingBox();
                    const material = Array.isArray(original.material) ? original.material.map(displayMaterial) : displayMaterial(original.material);
                    const mesh = new THREE.Mesh(geometry, material);
                    mesh.name = original.name; mesh.visible = false;
                    mesh.userData.groupId = group.id;
                    const edges = new THREE.EdgesGeometry(geometry, 25);
                    geometries.add(edges);
                    mesh.add(new THREE.LineSegments(edges, edgeMaterial));
                    rig.add(mesh); meshes.push(mesh); group.meshes.push(mesh);
                }
            }
        }
        const omitted = [];
        source.traverse(node => { if (node.isMesh && !assignedMeshes.has(node)) omitted.push(node.name); });
        if (omitted.length) throw new Error(`斗拱构件未分组：${omitted.join('、')}`);
        const triangleCount = meshes.reduce((total, { geometry }) =>
            total + (geometry.index || geometry.attributes.position).count / 3, 0);
        if (meshes.length !== metadata.meshCount || new Set(meshes.map(mesh => mesh.name)).size !== meshes.length ||
            triangleCount !== location.registration.validation.triangles || meshes.some(mesh => mesh.geometry.boundingBox.isEmpty())) {
            throw new Error('斗拱模型实物件数、几何或面数与配准记录不一致');
        }
        const baseBounds = new THREE.Box3();
        groups[0].meshes.forEach(mesh => baseBounds.union(mesh.geometry.boundingBox));
        baseBounds.getCenter(bearingPoint); bearingPoint.y = baseBounds.min.y;
        for (const mesh of meshes) {
            const a = mesh.geometry.attributes.position, point = new THREE.Vector3();
            for (let i = 0; i < a.count; i++) {
                point.fromBufferAttribute(a, i);
                assembledRadius = Math.max(assembledRadius, point.length());
            }
        }
        const explosionInput = meshes.map(mesh => ({ id: mesh.name, groupId: mesh.userData.groupId,
            min: mesh.geometry.boundingBox.min.toArray(), max: mesh.geometry.boundingBox.max.toArray() }));
        const explosionPlan = dense ? planCompactExplosion(explosionInput) : planVerticalExplosion(explosionInput);
        const offsets = new Map(explosionPlan.groups.map(entry => [entry.id, entry.targetOffset]));
        meshes.forEach(mesh => { mesh.userData.explode = new THREE.Vector3().fromArray(offsets.get(mesh.name)); });
        for (const mesh of meshes) {
            const positions = mesh.geometry.attributes.position, point = new THREE.Vector3();
            for (let i = 0; i < positions.count; i++) {
                point.fromBufferAttribute(positions, i).add(mesh.userData.explode);
                expandedRadius = Math.max(expandedRadius, point.length());
            }
        }
        assembledOrbitBounds = orbitBounds(0);
        expandedOrbitBounds = orbitBounds(1);
        radius = assembledRadius;
        stage = document.createElement('div'); stage.className = 'column-stage';
        stage.dataset.total = String(groups.length);
        stage.dataset.exhibitIndex = String(metadata.chapterIndex || 0);
        stage.dataset.model = metadata.model;
        stage.dataset.physicalCount = String(meshes.length);
        stage.dataset.triangleCount = String(triangleCount);
        stage.dataset.liveRigId = rig.uuid;
        stage.dataset.explosionBounds = JSON.stringify(explosionPlan);
        stage.dataset.materialDisplay = JSON.stringify({ ...metadata.materialDisplay, sourceUnchanged: true, retainedUV: true, retainedBaseColorMap: true });
        stage.innerHTML = `<div class="column-rack"></div><div class="column-build" tabindex="0" aria-label="斗拱拼装区，滑动旋转，俯仰限三十度"><canvas class="column-location-drawing" role="img" aria-label="对应斗拱的建筑位置线稿与文字"></canvas></div><div class="column-location-caption" hidden></div><div class="column-feedback" aria-live="polite"></div>`;
        workspace.replaceChildren(stage);
        rack = stage.querySelector('.column-rack'); build = stage.querySelector('.column-build');
        feedback = stage.querySelector('.column-feedback'); drawing = stage.querySelector('.column-location-drawing');
        drawing.style.opacity = '0';
        placementLayer = location.standalone ? {
            layout: (w,h) => ({targetOrigin:[w/2,h/2],pixelsPerModelUnit:1,scale:1,left:0,top:0}),
            dispose() {}
        } : await createPlacementLayer(drawing, location.registration, { signal: request.signal });
        if (disposed || signal?.aborted) { placementLayer.dispose(); throw aborted(); }
        caption = stage.querySelector('.column-location-caption');
        caption.append(document.createTextNode(location.zh || '檐下承托 · 位置示意'));
        const locationEnglish = document.createElement('small'); locationEnglish.textContent = location.en || 'Support beneath the eaves · Schematic placement';
        caption.appendChild(locationEnglish);
        next = document.createElement('button');
        next.type = 'button'; next.className = 'column-next'; next.hidden = true;
        next.textContent = '下一章 · Continue';
        (continueHost || build).appendChild(next);
        rack.style.setProperty('--column-rack-rows', String(Math.ceil(groups.length / 3)));
        canvas = document.createElement('canvas'); canvas.className = 'column-render-canvas';
        canvas.setAttribute('aria-hidden', 'true'); stage.appendChild(canvas);
        const params = new URLSearchParams(window.location.search);

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
        renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
        renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
        const pmrem = new THREE.PMREMGenerator(renderer);
        const room = new RoomEnvironment(renderer);
        try {
            environmentTarget = pmrem.fromScene(room, .04);
            scene.environment = environmentTarget.texture;
        } finally { room.dispose(); pmrem.dispose(); }
        createRack(); bindEvents();
        observer = new ResizeObserver(resize); observer.observe(stage); observer.observe(build);
        updateCurrent(); setPhase('assembling'); resize();
        if (params.get('previewScene') === '4' && params.get('built') === '1') {
            for (const group of groups) group.meshes.forEach(mesh => { mesh.visible = true; });
            stage.dataset.review = 'built';
            placed = groups.length; updateCurrent(); render();
            feedback.textContent='滑动旋转查看 · Drag to inspect';
            next.textContent = location.standalone ? '查看拆解与合拢' : '查看拆解与落位'; next.hidden = false;
            next.addEventListener('click',()=>{next.hidden=true;next.textContent='下一章 · Continue';finishAssembly();},{once:true,signal:events.signal});
        }
        return { dispose };
    } catch (error) { dispose(); throw error; }

    function createRack() {
        const order = groups.map((_, i) => i);
        // Fixed reproducible shuffle, with no modulo collisions at 15 or 20 trays.
        let seed = 1729 + groups.length;
        for (let i = order.length - 1; i > 0; i--) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; const j = seed % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
        for (const index of order) {
            const group = groups[index], button = document.createElement('button');
            button.type = 'button'; button.className = 'column-piece';
            button.dataset.index = String(index); button.dataset.groupId = group.id;
            button.setAttribute('aria-label', `${group.name} · ${group.nameEn}`);
            const viewport = document.createElement('div'); viewport.className = 'column-piece-viewport';
            const label = document.createElement('span'); label.className = 'column-piece-label'; label.textContent = group.name;
            button.append(viewport, label); rack.appendChild(button); parts[index] = button;
            const thumbScene = litScene(), thumbRig = new THREE.Group(); thumbScene.add(thumbRig);
            thumbScene.environment = scene.environment;
            // A tray groups same-tier timbers. Show its largest representative at
            // full readable size instead of shrinking four to six copies into a grid.
            // Only the thumbnail is simplified; placement still adds every member.
            const representative = group.meshes.slice().sort((a, b) => {
                const score = mesh => {
                    const size = mesh.geometry.boundingBox.getSize(new THREE.Vector3());
                    return (size.x * .86 + size.z * .53) * (size.y + (size.x + size.z) * .2);
                };
                return score(b) - score(a);
            })[0];
            const clone = representative.clone(); clone.visible = true; thumbRig.add(clone);
            button.dataset.physicalCount = String(group.meshes.length);
            viewport.dataset.representativeMesh = representative.name;
            viewport.dataset.previewMode = group.meshes.length > 1 ? 'representative of named group' : 'single physical member';
            const bounds = new THREE.Box3().setFromObject(thumbRig), middle = bounds.getCenter(new THREE.Vector3());
            thumbRig.position.copy(middle).negate();
            const sphere = bounds.getBoundingSphere(new THREE.Sphere());
            const thumbCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 1000);
            thumbCamera.position.set(1.1, .7, 1.8).normalize().multiplyScalar(sphere.radius * 4 + 1);
            thumbCamera.lookAt(0, 0, 0);
            thumbRig.updateMatrixWorld(true); thumbCamera.updateMatrixWorld(true);
            const projectedBounds = new THREE.Box2();
            const centredBounds = new THREE.Box3().setFromObject(thumbRig);
            for (const x of [centredBounds.min.x, centredBounds.max.x]) for (const y of [centredBounds.min.y, centredBounds.max.y]) for (const z of [centredBounds.min.z, centredBounds.max.z]) {
                const point = new THREE.Vector3(x, y, z).applyMatrix4(thumbCamera.matrixWorldInverse);
                projectedBounds.expandByPoint(new THREE.Vector2(point.x, point.y));
            }
            thumbnails[index] = { scene: thumbScene, camera: thumbCamera, projectedBounds, viewport };
        }
    }
    function resize() {
        if (disposed || !stage.clientWidth || !stage.clientHeight) return;
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        if (dpr !== renderDpr) { renderDpr = dpr; renderer.setPixelRatio(dpr); }
        renderer.setSize(stage.clientWidth, stage.clientHeight, false);
        render();
    }
    function paint(view, item, stageRect) {
        if (!(view.width > 0 && view.height > 0)) return;
        // Three floors each viewport component after multiplying by DPR. Map
        // the fractional CSS window to the actual backing store, then put the
        // fractional remainder back into the projection (not into the PNG).
        const sx = canvas.width / stageRect.width, sy = canvas.height / stageRect.height;
        const x = (view.left - stageRect.left) * sx, y = (stageRect.bottom - view.bottom) * sy;
        const w = view.width * sx, h = view.height * sy;
        const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
        const left = Math.max(0, x0), bottom = Math.max(0, y0);
        const right = Math.min(canvas.width, x1), top = Math.min(canvas.height, y1);
        if (right <= left || top <= bottom) return;
        const vw = x1 - x0, vh = y1 - y0;
        const css = pixels => (pixels + 1e-6) / renderDpr;
        renderer.setViewport(css(x0), css(y0), css(vw), css(vh));
        renderer.setScissor(css(left), css(bottom), css(right - left), css(top - bottom));
        const cam = item.camera, projection = cam.projectionMatrix.clone();
        const correction = new THREE.Matrix4().set(
            w / vw, 0, 0, (2 * (x - x0) + w - vw) / vw,
            0, h / vh, 0, (2 * (y - y0) + h - vh) / vh,
            0, 0, 1, 0, 0, 0, 0, 1);
        cam.projectionMatrix.premultiply(correction);
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        try { renderer.clearDepth(); renderer.render(item.scene, cam); }
        finally {
            cam.projectionMatrix.copy(projection);
            cam.projectionMatrixInverse.copy(projection).invert();
        }
    }
    function orbitBounds(explosion, nodes = meshes, localCentre = new THREE.Vector3()) {
        let horizontalRadius = 0, verticalExtent = 0, maxHeight = 0;
        // A perspective frustum fits when |y| + frameFill*tan(fov/2)*z
        // stays below frameFill*half. Maximise this linear form over every
        // yaw and allowed pitch, not just over the current silhouette.
        const slope = frameFill * tangent, limit = maximumPitch + Math.atan(slope);
        for (const mesh of nodes) {
            const offset = mesh.userData.explode.clone().multiplyScalar(explosion).sub(localCentre);
            const positions = mesh.geometry.attributes.position;
            for (let i = 0; i < positions.count; i++) {
                const radial = Math.hypot(positions.getX(i) + offset.x, positions.getZ(i) + offset.z);
                const height = Math.abs(positions.getY(i) + offset.y);
                const angle = Math.min(limit, Math.atan2(radial, height));
                horizontalRadius = Math.max(horizontalRadius, radial);
                maxHeight = Math.max(maxHeight, height);
                verticalExtent = Math.max(verticalExtent, height * Math.cos(angle) + radial * Math.sin(angle));
            }
        }
        return { horizontalRadius, maxHeight, verticalExtent: verticalExtent * Math.hypot(1, slope), maximumPitch };
    }
    function orbitHalfHeight(bounds, aspect) {
        const horizontal = bounds.horizontalRadius * Math.hypot(1 / (aspect * frameFill), tangent)
            + bounds.maxHeight * Math.sin(maximumPitch) * tangent;
        return Math.max(bounds.verticalExtent / frameFill, horizontal);
    }
    function assemblyView(aspect, fullHalf) {
        const now = performance.now();
        const sample = () => {
            const t = ease((now - assemblyFraming.started) / 420);
            return { half: assemblyFraming.from.half + (assemblyFraming.target.half - assemblyFraming.from.half) * t,
                centre: assemblyFraming.from.centre.clone().lerp(assemblyFraming.target.centre, t), progress: t };
        };
        const key = `${placed}:${aspect.toFixed(4)}`;
        if (assemblyFraming?.key !== key) {
            // Reserve the next piece before it is released. Both ends of the
            // framing transition therefore already contain every visible part.
            const nodes = groups.slice(0, Math.min(placed + 1, groups.length)).flatMap(group => group.meshes);
            const box = new THREE.Box3(); nodes.forEach(mesh => box.union(mesh.geometry.boundingBox));
            const complete = nodes.length === meshes.length;
            const centre = complete ? new THREE.Vector3() : box.getCenter(new THREE.Vector3());
            const bounds = complete ? assembledOrbitBounds : orbitBounds(0, nodes, centre);
            const target = { half: Math.max(fullHalf * .6, orbitHalfHeight(bounds, aspect)), centre };
            const resized = assemblyFraming && Math.abs(assemblyFraming.aspect - aspect) > .001;
            const from = assemblyFraming && !resized ? sample() : target;
            // Several pieces can be released before the preceding 420 ms view
            // change finishes. Include the newly visible geometry at the old
            // centre as well, so both endpoints of this new transition contain
            // it; the interpolated frusta then contain it throughout the move.
            if (placed > 0) {
                const visible = groups.slice(0, placed).flatMap(group => group.meshes);
                const safe = orbitBounds(0, visible, from.centre);
                from.half = Math.max(from.half, orbitHalfHeight(safe, aspect));
            }
            assemblyFraming = { key, aspect, started: now, from, target };
        }
        const current = sample();
        if (current.progress < 1 && !framingFrame) framingFrame = requestAnimationFrame(() => {
            framingFrame = 0;
            if (!disposed && (phase === 'assembling' || phase === 'assembled')) render();
        });
        return { ...current, reservedGroups: Math.min(placed + 1, groups.length) };
    }
    function fit(view) {
        const aspect = view.width / view.height;
        const assembledHalf = orbitHalfHeight(assembledOrbitBounds, aspect);
        const expandedHalf = orbitHalfHeight(expandedOrbitBounds, aspect);
        const orbitHalf = assembledHalf + (expandedHalf - assembledHalf) * spread;
        const framing = phase === 'assembling' || phase === 'assembled' ? assemblyView(aspect, assembledHalf) : null;
        const half = framing?.half ?? orbitHalf;
        const distance = half / tangent;
        camera = travel === 1 ? orthographic : perspective;
        camera.position.set(0, Math.sin(pitch) * distance, Math.cos(pitch) * distance);
        camera.lookAt(0, 0, 0);
        camera.updateMatrixWorld(true);
        if (travel > 0) {
            orthographic.left = -half * aspect; orthographic.right = half * aspect;
            orthographic.top = half; orthographic.bottom = -half;
            orthographic.near = distance * .1; orthographic.far = distance * 2;
            orthographic.updateProjectionMatrix();
        }
        if (camera === perspective) {
            perspective.aspect = aspect;
            perspective.near = distance * .1; perspective.far = distance * 2;
            perspective.updateProjectionMatrix();
            if (travel > 0) {
                // Normalise w to 1 at the rig origin before blending. Both
                // projections then share scale, clip planes and optical axis.
                const p = perspective.projectionMatrix.elements, o = orthographic.projectionMatrix.elements;
                for (let i = 0; i < 16; i++) p[i] = (1 - travel) * p[i] / distance + travel * o[i];
                perspective.projectionMatrixInverse.copy(perspective.projectionMatrix).invert();
            }
        }
        return { half, orbitHalf, framing };
    }
    function fitThumbnail(item, view, record = true) {
        const aspect = view.width / Math.max(1, view.height);
        const bounds = item.projectedBounds, size = bounds.getSize(new THREE.Vector2());
        const middle = bounds.getCenter(new THREE.Vector2());
        const halfWidth = Math.max(size.x, size.y * aspect, .001) / (2 * .92);
        const halfHeight = halfWidth / aspect, cam = item.camera;
        cam.left = middle.x - halfWidth; cam.right = middle.x + halfWidth;
        cam.top = middle.y + halfHeight; cam.bottom = middle.y - halfHeight; cam.updateProjectionMatrix();
        if (record) item.viewport.dataset.fit = JSON.stringify({ strategy: 'camera-projected representative bounds',
            width: view.width, height: view.height, occupiedWidth: size.x / (halfWidth * 2), occupiedHeight: size.y / (halfHeight * 2),
            projectedBounds: { min: bounds.min.toArray(), max: bounds.max.toArray() } });
    }
    function requestRender() {
        if (disposed || renderFrame) return;
        renderFrame = requestAnimationFrame(() => { renderFrame = 0; render(); });
    }
    function render() {
        if (disposed || !renderer || !stage) return;
        const rect = drawing.getBoundingClientRect(), stageRect = canvas.getBoundingClientRect();
        if (!(stageRect.width > 0 && stageRect.height > 0 && rect.width > 0 && rect.height > 0 && canvas.width && canvas.height)) return;
        const imageLayout = placementLayer.layout(rect.width, rect.height);
        if (!imageLayout) return;
        renderer.setScissorTest(false); renderer.setClearColor(0, 0); renderer.clear(); renderer.setScissorTest(true);
        const { half, orbitHalf, framing } = fit(rect);
        const pixelsPerUnit = rect.height / (2 * half);
        const targetOrigin = imageLayout.targetOrigin;
        const targetScale = imageLayout.pixelsPerModelUnit / pixelsPerUnit;
        rig.rotation.y = yaw;
        rig.scale.setScalar((1 - travel) + travel * targetScale);
        // Translate along the camera plane so the landing never introduces
        // a hidden depth shift. All offsets are absolute, never accumulated.
        const localCentre = framing?.centre || new THREE.Vector3();
        rig.position.copy(localCentre).negate().applyQuaternion(rig.quaternion);
        if (travel > 0) {
            rig.position.set(targetOrigin[0] - rect.width / 2, rect.height / 2 - targetOrigin[1], 0)
                .multiplyScalar(travel / pixelsPerUnit).applyQuaternion(camera.quaternion);
        }
        for (const mesh of meshes) {
            if (spread === 0) mesh.position.set(0, 0, 0);
            else mesh.position.copy(mesh.userData.explode).multiplyScalar(spread);
        }
        rig.updateMatrixWorld(true);
        const viewProjection = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        const mvp = new THREE.Matrix4(), point = new THREE.Vector3();
        const spec = location.standalone ? {yaw,pitch} : location.registration, cy = Math.cos(spec.yaw), sy = Math.sin(spec.yaw);
        const cp = Math.cos(spec.pitch), sp = Math.sin(spec.pitch);
        const newBox = id => ({ id, left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity });
        const extend = (outer, inner) => {
            outer.left = Math.min(outer.left, inner.left); outer.right = Math.max(outer.right, inner.right);
            outer.top = Math.min(outer.top, inner.top); outer.bottom = Math.max(outer.bottom, inner.bottom);
        };
        const projected = [], physical = [], modelPixelBox = newBox();
        let maximumControlErrorPixels = 0;
        // One vertex pass records the actual visible geometry. Projecting
        // empty corners of diagonal members' AABBs would report false clips.
        for (let index = 0; index < placed; index++) {
            const group = groups[index], groupBox = newBox(group.id);
            for (const mesh of group.meshes) {
                const bounds = newBox(mesh.name), positions = mesh.geometry.attributes.position;
                mvp.multiplyMatrices(viewProjection, mesh.matrixWorld);
                for (let i = 0; i < positions.count; i++) {
                    point.fromBufferAttribute(positions, i).applyMatrix4(mvp);
                    const x = (point.x + 1) * rect.width / 2, y = (1 - point.y) * rect.height / 2;
                    bounds.left = Math.min(bounds.left, x); bounds.right = Math.max(bounds.right, x);
                    bounds.top = Math.min(bounds.top, y); bounds.bottom = Math.max(bounds.bottom, y);
                    if (travel === 1) {
                        point.fromBufferAttribute(positions, i);
                        const dx = cy * point.x + sy * point.z;
                        const dy = cp * point.y - sp * (-sy * point.x + cy * point.z);
                        maximumControlErrorPixels = Math.max(maximumControlErrorPixels, Math.hypot(
                            x - targetOrigin[0] - imageLayout.pixelsPerModelUnit * dx,
                            y - targetOrigin[1] + imageLayout.pixelsPerModelUnit * dy));
                    }
                }
                physical.push(bounds); extend(groupBox, bounds);
            }
            projected.push(groupBox); extend(modelPixelBox, groupBox);
        }
        const { width, height } = rect;
        stage.dataset.projectedParts = JSON.stringify({ width, height, parts: projected });
        stage.dataset.projectedPhysicalParts = JSON.stringify({ width, height, parts: physical });
        const projectedWidth = placed ? modelPixelBox.right - modelPixelBox.left : 0;
        const projectedHeight = placed ? modelPixelBox.bottom - modelPixelBox.top : 0;
        stage.dataset.fit = JSON.stringify({ strategy: 'angle-independent physical orbit envelope', margin: .04,
            projection: travel === 1 ? 'orthographic' : travel > 0 ? 'transition' : 'perspective', spread,
            cameraCentreLocked: !framing, worldToPixel: pixelsPerUnit, orbitHalfHeight: orbitHalf,
            progressiveAssembly: !!framing, framingProgress: framing?.progress ?? 1, framingCentre: localCentre.toArray(),
            reservedGroups: framing?.reservedGroups, assembledOrbitBounds, expandedOrbitBounds,
            width, height, halfHeight: half, radius, assembledRadius, expandedRadius,
            projectedWidth: projectedWidth / pixelsPerUnit, projectedHeight: projectedHeight / pixelsPerUnit,
            horizontalOccupancy: projectedWidth / width, verticalOccupancy: projectedHeight / height });
        const projectedBearing = bearingPoint.clone().applyMatrix4(rig.matrixWorld).project(camera);
        const origin = new THREE.Vector3().applyMatrix4(rig.matrixWorld).project(camera);
        const actualOrigin = [(origin.x + 1) / 2 * rect.width, (1 - origin.y) / 2 * rect.height];
        const modelOpacity = 1;
        const referenceModelPixelBox = (location.registration.sourceModelBoxPixels || []).map((value, axis) => value * imageLayout.scale + (axis % 2 ? imageLayout.top : imageLayout.left));
        stage.dataset.locationAnchor = JSON.stringify({ target: targetOrigin, actualOrigin, projectedBearing: [(projectedBearing.x + 1) / 2, (1 - projectedBearing.y) / 2], travel, referenceReveal,
            drawingOpacity: Number(drawing.style.opacity || 0), modelOpacity, outlineOpacity: outlineMaterial.opacity, scale: rig.scale.x, yaw, pitch,
            drawing: location.image, placementOrder: location.standalone ? 'reassembly' : 'same live model settles before linework and labels reveal',
            imageLayout, silhouetteIou: location.registration.iou, modelInstances: 1, sourceColouredModelDrawn: false,
            maximumControlErrorPixels, modelPixelBox: travel === 1 ? modelPixelBox : null, referenceModelPixelBox,
            interpretation: location.standalone ? 'original standalone assembly' : 'registered to the supplied model image with one uniform scale' });
        paint(rect, { scene, camera }, stageRect);
        for (let i = 0; i < thumbnails.length; i++) {
            if (i < placed) continue;
            const item = thumbnails[i], view = item.viewport.getBoundingClientRect();
            if (!(view.width > 0 && view.height > 0)) continue;
            fitThumbnail(item, view); paint(view, item, stageRect);
        }
        if (drag) {
            const item = thumbnails[drag.index], size = Math.min(rect.width, rect.height) * .25;
            const view = { left: drag.x - size / 2, top: drag.y - size / 2, bottom: drag.y + size / 2, width: size, height: size };
            fitThumbnail(item, view, false); paint(view, item, stageRect);
        }
        sync();
    }
    function updateCurrent() {
        parts.forEach((part, index) => {
            part.classList.toggle('is-current', index === placed);
            part.classList.toggle('is-placed', index < placed);
            part.setAttribute('aria-disabled', String(index < placed));
        });
        if (placed < groups.length) feedback.textContent = `拖入高亮构件 · ${placed}/${groups.length} · Drag the highlighted piece`;
    }
    function place(index) {
        if (disposed || signal?.aborted || phase !== 'assembling' || index !== placed || !groups[index]) return;
        const group = groups[index];
        group.meshes.forEach(mesh => { mesh.visible = true; });
        placed += 1;
        updateCurrent(); render();
        onPart?.({ id: group.id, name: group.name, nameEn: group.nameEn, role: group.role, roleEn: group.roleEn, placed, total: groups.length });
        if (!disposed && placed === groups.length) finishAssembly();
    }
    function bindEvents() {
        const activePointers = new Set();
        const options = { signal: events.signal };
        const captureOptions = { ...options, capture: true };
        const insideBuild = (x, y) => {
            const rect = build.getBoundingClientRect();
            return x > rect.left && x < rect.right && y > rect.top && y < rect.bottom;
        };
        const release = gesture => {
            if (gesture?.target.hasPointerCapture(gesture.pointerId)) gesture.target.releasePointerCapture(gesture.pointerId);
        };
        const clearGesture = (repaint = true) => {
            const previousDrag = drag, previousOrbit = orbit;
            drag = null; orbit = null;
            previousDrag?.target.classList.remove('is-dragging');
            build.classList.remove('is-drop-target');
            release(previousDrag); release(previousOrbit);
            if (renderFrame) { cancelAnimationFrame(renderFrame); renderFrame = 0; }
            if (repaint && (previousDrag || previousOrbit)) render();
        };
        const cancel = event => {
            if (event) activePointers.delete(event.pointerId);
            if (!event || drag?.pointerId === event.pointerId || orbit?.pointerId === event.pointerId) {
                clearGesture();
                if (phase === 'assembling') updateCurrent();
            }
        };
        window.addEventListener('pointerdown', event => {
            if (drag?.pointerId === event.pointerId || orbit?.pointerId === event.pointerId) clearGesture();
            activePointers.add(event.pointerId);
            if (activePointers.size > 1) clearGesture();
        }, captureOptions);
        // Keyboard/assistive activation follows exactly the same order as a
        // drop. A pointer click alone must not bypass the drag threshold.
        rack.addEventListener('click', event => {
            const part = event.target.closest('.column-piece');
            if (part && event.detail === 0 && !drag && !orbit) place(Number(part.dataset.index));
        }, options);
        stage.addEventListener('pointerdown', event => {
            if (phase !== 'assembling' || activePointers.size !== 1 || event.button !== 0 || drag || orbit) return;
            const part = event.target.closest('.column-piece');
            if (part) {
                const index = Number(part.dataset.index);
                if (index < placed) return;
                event.preventDefault();
                drag = { index, target: part, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
                    x: event.clientX, y: event.clientY, moved: false };
                part.classList.add('is-dragging');
                part.setPointerCapture(event.pointerId);
                render();
            } else if (build.contains(event.target) && !event.target.closest('button')) {
                event.preventDefault();
                const view = build.getBoundingClientRect();
                orbit = { target: build, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, yaw, pitch,
                    yawRate: Math.PI / Math.max(1, view.width), pitchRate: 2 * maximumPitch / Math.max(1, view.height) };
                build.setPointerCapture(event.pointerId);
            }
        }, options);
        window.addEventListener('pointermove', event => {
            if (phase !== 'assembling') return;
            if (drag?.pointerId === event.pointerId) {
                event.preventDefault();
                drag.x = event.clientX; drag.y = event.clientY;
                drag.moved ||= Math.hypot(drag.x - drag.startX, drag.y - drag.startY) >= 8;
                build.classList.toggle('is-drop-target', drag.moved && drag.index === placed && insideBuild(drag.x, drag.y));
                requestRender();
            } else if (orbit?.pointerId === event.pointerId) {
                event.preventDefault();
                yaw = orbit.yaw + (event.clientX - orbit.startX) * orbit.yawRate;
                pitch = clamp(orbit.pitch + (event.clientY - orbit.startY) * orbit.pitchRate, -maximumPitch, maximumPitch);
                requestRender();
            }
        }, { ...captureOptions, passive: false });
        window.addEventListener('pointerup', event => {
            activePointers.delete(event.pointerId);
            if (drag?.pointerId === event.pointerId) {
                const candidate = drag;
                const valid = phase === 'assembling' && candidate.index === placed
                    && (candidate.moved || Math.hypot(event.clientX - candidate.startX, event.clientY - candidate.startY) >= 8)
                    && insideBuild(event.clientX, event.clientY);
                clearGesture(!valid);
                if (!valid) {
                    updateCurrent();
                    if (candidate.moved && candidate.index === placed) feedback.textContent = '拖入中央拼装区 · Drag the highlighted piece into the centre';
                    return;
                }
                place(candidate.index);
            } else if (orbit?.pointerId === event.pointerId) clearGesture();
        }, captureOptions);
        window.addEventListener('pointercancel', cancel, captureOptions);
        stage.addEventListener('lostpointercapture', cancel, options);
        window.addEventListener('resize', resize, options);
        window.addEventListener('blur', () => { activePointers.clear(); cancel(); }, options);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) { activePointers.clear(); cancel(); }
        }, options);
        stage.addEventListener('wheel', event => event.preventDefault(), { ...options, passive: false });
        stage.addEventListener('gesturestart', event => event.preventDefault(), { ...options, passive: false });
        stage.addEventListener('gesturechange', event => event.preventDefault(), { ...options, passive: false });
        stage.addEventListener('contextmenu', event => event.preventDefault(), options);
        build.addEventListener('keydown', event => {
            if (phase !== 'assembling' || event.target !== build) return;
            if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
            event.preventDefault();
            if (event.key === 'ArrowLeft') yaw -= .06;
            if (event.key === 'ArrowRight') yaw += .06;
            if (event.key === 'ArrowUp') pitch = clamp(pitch - .04, -maximumPitch, maximumPitch);
            if (event.key === 'ArrowDown') pitch = clamp(pitch + .04, -maximumPitch, maximumPitch);
            render();
        }, options);
        next.addEventListener('click', event => {
            event.stopPropagation();
            if (disposed || signal?.aborted || phase !== 'complete' || next.disabled) return;
            next.disabled = true;
            onComplete?.();
        }, options);
    }
    function finishAssembly() {
        const startingYaw = yaw, startingPitch = pitch;
        const afterTurn = startingYaw + Math.PI * 2;
        const targetYaw = location.yaw ?? -.35;
        const targetPitch = location.pitch ?? .12;
        const locationYaw = afterTurn + Math.atan2(Math.sin(targetYaw - afterTurn), Math.cos(targetYaw - afterTurn));
        const steps = [
            { phase: 'assembled', duration: 650, label: '斗拱拼装完成 · Assembly complete', update: () => {} },
            { phase: 'exploding', duration: 2400, label: '层层分解 · Exploded view', update: t => {
                const progress = ease(t);
                spread = progress;
                radius = assembledRadius + (expandedRadius - assembledRadius) * progress;
                pitch = startingPitch + (explodedPitch - startingPitch) * progress;
            } },
            { phase: 'rotating', duration: 14000, label: '环视承托关系 · Reading the connections', update: t => {
                yaw = startingYaw + Math.PI * 2 * t;
            } },
            { phase: 'reassembling', duration: 2300, label: '构件合拢 · Reassembling', update: t => {
                // Hold the fully restored pose before starting the registered move.
                const progress = ease(t / .85);
                spread = 1 - progress;
                radius = assembledRadius + (expandedRadius - assembledRadius) * spread;
                pitch = startingPitch + (explodedPitch - startingPitch) * spread;
            } },
            { phase: 'locating', duration: 1500, label: '由构件到建筑 · From bracket set to building', update: t => {
                travel = ease(t);
                yaw = afterTurn + (locationYaw - afterTurn) * travel;
                pitch = startingPitch + (targetPitch - startingPitch) * travel;
                referenceReveal = 0; drawing.style.opacity = '0';
            } },
            { phase: 'revealing', duration: 900, label: '檐下承托 · Position beneath the eaves', update: t => {
                referenceReveal = ease(t);
                drawing.style.opacity = String(referenceReveal);
                caption.hidden = false; caption.style.opacity = String(referenceReveal);
                feedback.hidden = true;
            } }
        ];
        if (location.standalone) steps.splice(steps.findIndex(step => step.phase === 'locating'));
        animation = { step: 0, elapsed: 0, previous: null };
        setPhase('assembled');
        feedback.textContent = steps[0].label;
        const advance = now => {
            if (disposed || signal?.aborted || !animation) return;
            if (document.hidden) {
                animation.previous = null; raf = requestAnimationFrame(advance); return;
            }
            // Cap time advances so a background tab cannot skip the explanatory stages.
            if (animation.previous !== null) animation.elapsed += Math.min(64, Math.max(0, now - animation.previous));
            animation.previous = now;
            let current = steps[animation.step];
            if (animation.elapsed >= current.duration) {
                current.update(1);
                animation.elapsed -= current.duration;
                animation.step += 1;
                if (animation.step === steps.length) {
                    animation = null; raf = 0;
                    caption.hidden = false; caption.style.opacity = '1'; next.hidden = false;
                    feedback.textContent = ''; feedback.hidden = true;
                    setPhase('complete'); render();
                    return;
                }
                current = steps[animation.step];
                feedback.textContent = current.label;
                setPhase(current.phase);
            }
            if (disposed || !animation) return;
            current.update(clamp(animation.elapsed / current.duration, 0, 1));
            render();
            raf = requestAnimationFrame(advance);
        };
        raf = requestAnimationFrame(advance);
    }
}



