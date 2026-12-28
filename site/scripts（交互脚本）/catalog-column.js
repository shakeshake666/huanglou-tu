import * as THREE from 'three';
import { loadColumnMetadata } from './column-metadata.js?v=20261026-wide-compact';
export { loadColumnMetadata } from './column-metadata.js?v=20261026-wide-compact';
import { createPlacementLayer } from './column-placement.js?v=20261026-wide-compact';
import { planCompactExplosion } from './column-compact-explosion.js?v=20261229-spatial1';
import { GLTFLoader } from './vendor/three-0.161.0/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from './vendor/three-0.161.0/examples/jsm/environments/RoomEnvironment.js';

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

export async function createColumnAssembly(workspace, { signal, metadata: suppliedMetadata, continueHost, onPart, onPhase, onComplete } = {}) {
    if (signal?.aborted) throw aborted();
    const events = new AbortController();
    let disposed = false, renderer, source, environmentTarget, raf = 0, observer, drag = null, orbit = null;
    let stage, build, rack, canvas, feedback, drawing, caption, next, placementLayer;
    let groups = [], parts = [], thumbnails = [], placed = 0, phase = 'loading';
    if (suppliedMetadata?.chapterIndex === 3) {
        const bay = await import('./bay-assembly.js');
        return bay.createColumnAssembly(workspace, {signal,metadata:suppliedMetadata,continueHost,onPart,onPhase,onComplete});
    }
    let yaw = -.35, pitch = .12, spread = 0, travel = 0, referenceReveal = 0, animation = null;
    let assembledRadius = 1, expandedRadius = 1, radius = 1;
    let assembledOrbitBounds, expandedOrbitBounds;
    let progressiveAssembly = false, assemblyFraming = null, framingFrame = 0;
    let exhibitMetadata, location = {};
    let outlineMaterial;
    const bearingPoint = new THREE.Vector3();
    const phaseHistory = [];
    const explodedPitch = .08;
    const meshes = [], geometries = new Set(), materials = new Set(), textures = new Set();
    const displayMaterials = new Map();
    const scene = litScene(), rig = new THREE.Group(); scene.add(rig);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .001, 1000);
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
        disposed = true; request.abort(); events.abort(); cancelAnimationFrame(raf); cancelAnimationFrame(framingFrame);
        observer?.disconnect(); signal?.removeEventListener('abort', dispose);
        if (stage) stage.dataset.phase = 'disposed';
        drag = null; orbit = null; animation = null;
        geometries.forEach(g => g.dispose());
        materials.forEach(m => m.dispose());
        textures.forEach(t => { t.image?.close?.(); t.dispose(); });
        scene.environment = null;
        thumbnails.forEach(item => { item.scene.environment = null; });
        environmentTarget?.dispose();
        renderer?.dispose(); renderer?.forceContextLoss();
        next?.remove();
        placementLayer?.dispose();
        canvas?.remove(); stage?.remove();
    }
    signal?.addEventListener('abort', dispose, { once: true });
    try {
        const metadata = suppliedMetadata || await loadColumnMetadata({ signal: request.signal });
        exhibitMetadata = metadata; location = { ...(metadata.location || {}) };
        progressiveAssembly = metadata.chapterIndex > 0;
        if (progressiveAssembly) {
            yaw = metadata.chapterIndex === 1 ? 1.15 : 1.4;
            pitch = .14;
        }
        const response = await fetch(asset(metadata.model), { signal: request.signal });
        if (!response.ok) throw new Error('斗拱模型资源读取失败');
        const buffer = await response.arrayBuffer();
        const gltf = await new GLTFLoader().parseAsync(buffer, asset('').href);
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
            material.needsUpdate = true;
            materials.add(material); displayMaterials.set(original, material);
            return material;
        };
        const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x6b4b32, transparent: true, opacity: .22, depthWrite: false });
        outlineMaterial = edgeMaterial;
        materials.add(edgeMaterial);
        center.copy(new THREE.Box3().setFromObject(source).getCenter(new THREE.Vector3()));
        groups = metadata.groups.slice().sort((a, b) => a.order - b.order);
        const assignedMeshes = new Set();
        for (const [groupIndex, group] of groups.entries()) {
            group.meshes = [];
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
        const explosionPlan = progressiveAssembly ? planCompactExplosion(explosionInput, { chapter: metadata.chapterIndex }) : planVerticalExplosion(explosionInput);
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
        stage.dataset.liveRigId = rig.uuid;
        stage.dataset.explosionBounds = JSON.stringify(explosionPlan);
        stage.dataset.materialDisplay = JSON.stringify({ ...metadata.materialDisplay, sourceUnchanged: true, retainedUV: true, retainedBaseColorMap: true });
        stage.innerHTML = `<div class="column-rack"></div><div class="column-build" tabindex="0" aria-label="斗拱拼装区，滑动旋转，俯仰限三十度"><canvas class="column-location-drawing" role="img" aria-label="对应斗拱的建筑位置线稿与文字"></canvas></div><div class="column-location-caption" hidden></div><div class="column-feedback" aria-live="polite"></div>`;
        workspace.replaceChildren(stage);
        rack = stage.querySelector('.column-rack'); build = stage.querySelector('.column-build');
        feedback = stage.querySelector('.column-feedback'); drawing = stage.querySelector('.column-location-drawing');
        drawing.style.opacity = '0';
        placementLayer = await createPlacementLayer(drawing, location.registration, { signal: request.signal });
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
        observer = new ResizeObserver(resize); observer.observe(stage);
        resize(); updateCurrent(); setPhase('assembling'); render();
        const query = new URLSearchParams(window.location.search);
        if (query.get('previewScene') === '4' && query.get('built') === '1') {
            groups.forEach(group=>group.meshes.forEach(mesh=>{mesh.visible=true;}));
            placed=groups.length; updateCurrent(); render();
            feedback.textContent='滑动旋转查看 · Drag to inspect';
            next.textContent='查看拆解与落位'; next.hidden=false;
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
        if (disposed) return;
        renderer.setSize(stage.clientWidth, stage.clientHeight, false); render();
    }
    function paint(view, item) {
        const r = stage.getBoundingClientRect();
        const x = view.left - r.left, y = r.bottom - view.bottom;
        const left = Math.max(0, x), bottom = Math.max(0, y);
        const right = Math.min(r.width, x + view.width), top = Math.min(r.height, y + view.height);
        if (right <= left || top <= bottom) return;
        renderer.setViewport(x, y, view.width, view.height);
        renderer.setScissor(left, bottom, right - left, top - bottom);
        renderer.clearDepth(); renderer.render(item.scene, item.camera);
    }
    function orbitBounds(explosion, nodes = meshes, localCentre = new THREE.Vector3()) {
        let horizontalRadius = 0, verticalExtent = 0;
        // A complete explosion is locked to the authored reading pitch; only
        // the assembled model can be tilted by hand through the full range.
        const maximumPitch = progressiveAssembly && explosion === 1 ? Math.abs(explodedPitch) : Math.PI / 6;
        for (const mesh of nodes) {
            const offset = mesh.userData.explode.clone().multiplyScalar(explosion).sub(localCentre);
            const include = (x, y, z) => {
                const radial = Math.hypot(x + offset.x, z + offset.z), height = Math.abs(y + offset.y);
                const angle = Math.min(maximumPitch, Math.atan2(radial, height));
                horizontalRadius = Math.max(horizontalRadius, radial);
                verticalExtent = Math.max(verticalExtent, height * Math.cos(angle) + radial * Math.sin(angle));
            };
            if (progressiveAssembly) {
                const positions = mesh.geometry.attributes.position;
                for (let i = 0; i < positions.count; i++) include(positions.getX(i), positions.getY(i), positions.getZ(i));
            } else {
                const box = mesh.geometry.boundingBox;
                for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) include(x, y, z);
            }
        }
        return { horizontalRadius, verticalExtent, maximumPitch };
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
            const centre = box.getCenter(new THREE.Vector3()), bounds = orbitBounds(0, nodes, centre);
            const target = { half: Math.max(fullHalf * .6, bounds.verticalExtent / .92, bounds.horizontalRadius / (aspect * .92)), centre };
            const resized = assemblyFraming && Math.abs(assemblyFraming.aspect - aspect) > .001;
            const from = assemblyFraming && !resized ? sample() : target;
            // Several pieces can be released before the preceding 420 ms view
            // change finishes. Include the newly visible geometry at the old
            // centre as well, so both endpoints of this new transition contain
            // it; the interpolated frusta then contain it throughout the move.
            if (placed > 0) {
                const visible = groups.slice(0, placed).flatMap(group => group.meshes);
                const safe = orbitBounds(0, visible, from.centre);
                from.half = Math.max(from.half, safe.verticalExtent / .92, safe.horizontalRadius / (aspect * .92));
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
    function fit(cam, r, view) {
        const aspect = view.width / Math.max(1, view.height);
        const legacyHalf = r / .91 * Math.max(1, 1 / aspect);
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw), cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
        for (const mesh of meshes) {
            const box = mesh.geometry.boundingBox, offset = mesh.userData.explode.clone().multiplyScalar(spread);
            for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
                const screenX = cosYaw * (x + offset.x) + sinYaw * (z + offset.z);
                const screenY = cosPitch * (y + offset.y) - sinPitch * (-sinYaw * (x + offset.x) + cosYaw * (z + offset.z));
                minX = Math.min(minX, screenX); maxX = Math.max(maxX, screenX);
                minY = Math.min(minY, screenY); maxY = Math.max(maxY, screenY);
            }
        }
        // Lock the viewing scale across an entire orbit. Re-fitting each angle
        // makes the timbers visibly grow and shrink as their silhouette changes.
        // The envelope covers every yaw and the allowed +/-30-degree pitch;
        // only the deliberate explosion and architectural landing change size.
        const assembledHalf = Math.max(assembledOrbitBounds.verticalExtent, assembledOrbitBounds.horizontalRadius / aspect) / .92;
        // During the move from a tilted assembly use the current pitch's
        // additional depth projection. Convex interpolation bounds every
        // in-between vertex, while the complete orbit has one constant scale.
        const tilt = Math.max(0, Math.sin(Math.abs(pitch)) - Math.sin(expandedOrbitBounds.maximumPitch));
        const expandedHalf = Math.max(expandedOrbitBounds.verticalExtent + tilt * expandedOrbitBounds.horizontalRadius,
            expandedOrbitBounds.horizontalRadius / aspect) / .92;
        const orbitHalf = assembledHalf + (expandedHalf - assembledHalf) * spread;
        const framing = progressiveAssembly && (phase === 'assembling' || phase === 'assembled') ? assemblyView(aspect, assembledHalf) : null;
        const half = (framing?.half ?? orbitHalf) * (1 - travel) + legacyHalf * travel;
        const localCentre = framing?.centre || new THREE.Vector3();
        const centreX = (cosYaw * localCentre.x + sinYaw * localCentre.z) * (1 - travel);
        const centreY = (cosPitch * localCentre.y - sinPitch * (-sinYaw * localCentre.x + cosYaw * localCentre.z)) * (1 - travel);
        cam.left = centreX - half * aspect; cam.right = centreX + half * aspect;
        cam.top = centreY + half; cam.bottom = centreY - half; cam.updateProjectionMatrix();
        stage.dataset.fit = JSON.stringify({ strategy: 'angle-independent physical orbit envelope', margin: .04, projectedWidth: maxX - minX, projectedHeight: maxY - minY,
            cameraCentreLocked: !framing, worldToPixel: view.height / (2 * half), orbitHalfHeight: orbitHalf,
            progressiveAssembly: !!framing, framingProgress: framing?.progress ?? 1, framingCentre: localCentre.toArray(), reservedGroups: framing?.reservedGroups,
            assembledOrbitBounds, expandedOrbitBounds,
            width: view.width, height: view.height, centreX, centreY, halfHeight: half, horizontalOccupancy: (maxX - minX) / (2 * half * aspect), verticalOccupancy: (maxY - minY) / (2 * half) });
        return half;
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
    function render() {
        if (disposed || !renderer || !stage) return;
        renderer.setScissorTest(false); renderer.setClearColor(0, 0); renderer.clear(); renderer.setScissorTest(true);
        // Use the same fractional CSS rectangle as the line canvas. clientWidth
        // rounds fractions and can shift the two layers after a window resize.
        const rect = drawing.getBoundingClientRect();
        const half = fit(camera, radius, rect);
        camera.position.set(0, Math.sin(pitch) * expandedRadius * 4, Math.cos(pitch) * expandedRadius * 4);
        camera.lookAt(0, 0, 0);
        rig.rotation.y = yaw;
        const imageLayout = placementLayer.layout(rect.width, rect.height);
        const targetScale = imageLayout.pixelsPerModelUnit * half * 2 / rect.height;
        rig.scale.setScalar(1 - travel * (1 - targetScale));
        const distance = half * 2;
        const targetOrigin = imageLayout.targetOrigin;
        const screenX = (targetOrigin[0] / rect.width - .5) * distance * rect.width / rect.height + (camera.left + camera.right) / 2;
        const screenY = (.5 - targetOrigin[1] / rect.height) * distance + (camera.top + camera.bottom) / 2;
        rig.position.set(screenX * travel, screenY * travel / Math.max(.1, Math.cos(pitch)), 0);
        const modelOpacity = 1;
        for (const material of displayMaterials.values()) {
            const transparent = modelOpacity < .999;
            if (material.transparent !== transparent) { material.transparent = transparent; material.needsUpdate = true; }
            material.opacity = modelOpacity; material.depthWrite = !transparent;
        }
        outlineMaterial.opacity = .22 * modelOpacity;
        meshes.forEach(mesh => mesh.position.copy(mesh.userData.explode).multiplyScalar(spread));
        rig.updateMatrixWorld(true); camera.updateMatrixWorld(true);
        const projected = groups.slice(0, placed).map(group => {
            let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
            for (const mesh of group.meshes) {
                const box = mesh.geometry.boundingBox;
                for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
                    const point = new THREE.Vector3(x, y, z).applyMatrix4(mesh.matrixWorld).project(camera);
                    left = Math.min(left, (point.x + 1) / 2 * rect.width);
                    right = Math.max(right, (point.x + 1) / 2 * rect.width);
                    top = Math.min(top, (1 - point.y) / 2 * rect.height);
                    bottom = Math.max(bottom, (1 - point.y) / 2 * rect.height);
                }
            }
            return { id: group.id, left, right, top, bottom };
        });
        stage.dataset.projectedParts = JSON.stringify({ width: rect.width, height: rect.height, parts: projected });
        const physical = meshes.filter(mesh => mesh.visible).map(mesh => {
            const box = mesh.geometry.boundingBox, point = new THREE.Vector3();
            let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
            const include = () => {
                point.applyMatrix4(mesh.matrixWorld).project(camera);
                const x = (point.x + 1) / 2 * rect.width, y = (1 - point.y) / 2 * rect.height;
                left = Math.min(left, x); right = Math.max(right, x);
                top = Math.min(top, y); bottom = Math.max(bottom, y);
            };
            if (progressiveAssembly) {
                const positions = mesh.geometry.attributes.position;
                for (let i = 0; i < positions.count; i++) { point.fromBufferAttribute(positions, i); include(); }
            } else {
                for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { point.set(x, y, z); include(); }
            }
            return { id: mesh.name, left, right, top, bottom };
        });
        stage.dataset.projectedPhysicalParts = JSON.stringify({ width: rect.width, height: rect.height, parts: physical });
        const projectedBearing = bearingPoint.clone().applyMatrix4(rig.matrixWorld).project(camera);
        const origin = new THREE.Vector3().applyMatrix4(rig.matrixWorld).project(camera);
        const actualOrigin = [(origin.x + 1) / 2 * rect.width, (1 - origin.y) / 2 * rect.height];
        let maximumControlErrorPixels = 0;
        const modelPixelBox = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
        if (travel === 1) {
            const spec = location.registration, cy = Math.cos(spec.yaw), sy = Math.sin(spec.yaw), cp = Math.cos(spec.pitch), sp = Math.sin(spec.pitch);
            const vertex = new THREE.Vector3();
            for (const mesh of meshes) {
                const positions = mesh.geometry.attributes.position;
                for (let i = 0; i < positions.count; i++) {
                    vertex.fromBufferAttribute(positions, i);
                    const x = cy * vertex.x + sy * vertex.z, y = cp * vertex.y - sp * (-sy * vertex.x + cy * vertex.z);
                    const expected = [targetOrigin[0] + imageLayout.pixelsPerModelUnit * x, targetOrigin[1] - imageLayout.pixelsPerModelUnit * y];
                    vertex.applyMatrix4(mesh.matrixWorld).project(camera);
                    const actual = [(vertex.x + 1) / 2 * rect.width, (1 - vertex.y) / 2 * rect.height];
                    maximumControlErrorPixels = Math.max(maximumControlErrorPixels, Math.hypot(actual[0] - expected[0], actual[1] - expected[1]));
                    modelPixelBox.left = Math.min(modelPixelBox.left, actual[0]); modelPixelBox.right = Math.max(modelPixelBox.right, actual[0]);
                    modelPixelBox.top = Math.min(modelPixelBox.top, actual[1]); modelPixelBox.bottom = Math.max(modelPixelBox.bottom, actual[1]);
                }
            }
        }
        const referenceModelPixelBox = location.registration.sourceModelBoxPixels.map((value, axis) => value * imageLayout.scale + (axis % 2 ? imageLayout.top : imageLayout.left));
        stage.dataset.locationAnchor = JSON.stringify({ target: targetOrigin, actualOrigin, projectedBearing: [(projectedBearing.x + 1) / 2, (1 - projectedBearing.y) / 2], travel, referenceReveal,
            drawingOpacity: Number(drawing.style.opacity || 0), modelOpacity, outlineOpacity: outlineMaterial.opacity, scale: rig.scale.x, yaw, pitch,
            drawing: location.image, placementOrder: 'same live model settles before linework and labels reveal',
            imageLayout, silhouetteIou: location.registration.iou, modelInstances: 1, sourceColouredModelDrawn: false,
            maximumControlErrorPixels, modelPixelBox: travel === 1 ? modelPixelBox : null, referenceModelPixelBox,
            interpretation: 'registered to the supplied model image with one uniform scale' });
        paint(rect, { scene, camera });
        for (let i = 0; i < thumbnails.length; i++) {
            if (i < placed) continue;
            const item = thumbnails[i], view = item.viewport.getBoundingClientRect();
            fitThumbnail(item, view); paint(view, item);
        }
        if (drag) {
            const item = thumbnails[drag.index], size = Math.min(rect.width, rect.height) * .25;
            const view = { left: drag.x - size / 2, top: drag.y - size / 2, bottom: drag.y + size / 2, width: size, height: size };
            fitThumbnail(item, view, false); paint(view, item);
        }
        stage.dataset.fit = JSON.stringify({ ...JSON.parse(stage.dataset.fit), radius, assembledRadius, expandedRadius, width: rect.width, height: rect.height });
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
    function bindEvents() {
        const activePointers = new Set();
        const options = { signal: events.signal };
        const insideBuild = (x, y) => {
            const rect = build.getBoundingClientRect();
            return x > rect.left && x < rect.right && y > rect.top && y < rect.bottom;
        };
        const release = gesture => {
            if (gesture?.target.hasPointerCapture(gesture.pointerId)) gesture.target.releasePointerCapture(gesture.pointerId);
        };
        const clearGesture = () => {
            const previousDrag = drag, previousOrbit = orbit;
            drag = null; orbit = null;
            previousDrag?.target.classList.remove('is-dragging');
            build.classList.remove('is-drop-target');
            release(previousDrag); release(previousOrbit);
            render();
        };
        const cancel = event => {
            if (event?.type === 'pointercancel') activePointers.delete(event.pointerId);
            if (!event || drag?.pointerId === event.pointerId || orbit?.pointerId === event.pointerId) {
                clearGesture();
                if (phase === 'assembling') updateCurrent();
            }
        };
        window.addEventListener('pointerdown', event => {
            activePointers.add(event.pointerId);
            if (activePointers.size > 1) clearGesture();
        }, { ...options, capture: true });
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
                orbit = { target: build, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, yaw, pitch };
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
                render();
            } else if (orbit?.pointerId === event.pointerId) {
                event.preventDefault();
                yaw = orbit.yaw + (event.clientX - orbit.startX) * .002;
                pitch = clamp(orbit.pitch + (event.clientY - orbit.startY) * .0018, -Math.PI / 6, Math.PI / 6);
                render();
            }
        }, { ...options, passive: false });
        window.addEventListener('pointerup', event => {
            activePointers.delete(event.pointerId);
            if (drag?.pointerId === event.pointerId) {
                const candidate = drag;
                const valid = phase === 'assembling' && candidate.moved && candidate.index === placed && insideBuild(event.clientX, event.clientY);
                clearGesture();
                if (!valid) {
                    updateCurrent();
                    if (candidate.moved) feedback.textContent = '拖入中央拼装区 · Drag the highlighted piece into the centre';
                    return;
                }
                const group = groups[placed];
                group.meshes.forEach(mesh => { mesh.visible = true; });
                placed += 1;
                updateCurrent(); render();
                onPart?.({ id: group.id, name: group.name, nameEn: group.nameEn, role: group.role, roleEn: group.roleEn, placed, total: groups.length });
                if (placed === groups.length) finishAssembly();
            } else if (orbit?.pointerId === event.pointerId) clearGesture();
        }, options);
        window.addEventListener('pointercancel', cancel, options);
        stage.addEventListener('lostpointercapture', cancel, options);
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
            if (event.key === 'ArrowUp') pitch = clamp(pitch - .04, -Math.PI / 6, Math.PI / 6);
            if (event.key === 'ArrowDown') pitch = clamp(pitch + .04, -Math.PI / 6, Math.PI / 6);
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
                const progress = ease(t);
                spread = 1 - progress;
                radius = expandedRadius + (assembledRadius - expandedRadius) * progress;
            } },
            { phase: 'locating', duration: 1500, label: '由构件到建筑 · From bracket set to building', update: t => {
                travel = ease(t);
                yaw = afterTurn + (locationYaw - afterTurn) * travel;
                pitch = explodedPitch + (targetPitch - explodedPitch) * travel;
                referenceReveal = 0; drawing.style.opacity = '0';
            } },
            { phase: 'revealing', duration: 900, label: '檐下承托 · Position beneath the eaves', update: t => {
                referenceReveal = ease(t);
                drawing.style.opacity = String(referenceReveal);
                caption.hidden = false; caption.style.opacity = String(referenceReveal);
                feedback.hidden = true;
            } }
        ];
        animation = { step: 0, elapsed: 0, previous: null };
        setPhase('assembled');
        feedback.textContent = steps[0].label;
        const advance = now => {
            if (disposed || signal?.aborted || !animation) return;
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
                    caption.hidden = false; next.hidden = false;
                    feedback.textContent = ''; feedback.hidden = true;
                    setPhase('complete'); render();
                    return;
                }
                current = steps[animation.step];
                feedback.textContent = current.label;
                setPhase(current.phase);
            }
            current.update(clamp(animation.elapsed / current.duration, 0, 1));
            render();
            raf = requestAnimationFrame(advance);
        };
        raf = requestAnimationFrame(advance);
    }
}
