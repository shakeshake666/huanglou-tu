import * as THREE from 'three';
import { GLTFLoader } from './vendor/three-0.161.0/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from './vendor/three-0.161.0/examples/jsm/loaders/DRACOLoader.js';

/*
 * 黄楼七组拼装视图。
 *
 * 分组数据不是按 mesh 切片：manifest 中的每一项都是 GLB scene 的根节点，
 * 因此此处始终移动完整 Object3D 子树，保留所有原始局部变换。
 */
const ASSET_ROOT = '../assets（媒体素材）/';
const ORBIT_LIMITS = Object.freeze({
    yawMin: -1.1,
    yawMax: 1.1,
    pitchMin: -0.2,
    pitchMax: 0.65,
    zoomMin: 0.72,
    zoomMax: 1.65
});

const COPY = Object.freeze({
    foundation: ['台基', 'Base'],
    platform: ['平台栏杆', 'Platform balustrade'],
    'lower-body': ['下层楼身', 'Lower frame'],
    'lower-roof': ['下层屋盖', 'Lower roof'],
    'upper-body': ['上层楼身', 'Upper frame'],
    'upper-eaves': ['上层檐部', 'Upper eaves'],
    'upper-roof': ['上层屋盖', 'Upper roof']
});

// Existing approved copy from 黄楼营造_构件作用与触屏依据_20260916.md.
const PART_NOTES = Object.freeze({
    foundation: ['台基抬高建筑基面，承托上部楼阁，并形成登临的平台。', 'The base supports the tower and raises its main floor above the surrounding ground.'],
    platform: ['栏杆围护平台边缘，为登临活动提供边界，便于凭栏眺望。', 'Balustrades guard the platform edges and provide a boundary for visitors enjoying the view.'],
    'lower-body': ['梁柱构架承接上部荷载，门窗与墙扇围合下层使用空间。', 'Beams and columns carry loads above, while walls and openings enclose the lower storey.'],
    'lower-roof': ['屋面覆盖下层空间，伸出的檐口遮挡雨水，保护墙身。', 'The lower roof shelters the spaces below, with projecting eaves helping protect the walls.'],
    'upper-body': ['上层梁柱承托屋盖，门窗围合楼内空间，形成登高眺望之所。', 'The upper frame supports the roof and encloses an elevated space for looking out.'],
    'upper-eaves': ['檐部构件连接楼身与屋盖，向外承托出檐，形成遮护。', 'Eaves components link the frame and roof, supporting its projection beyond the walls below.'],
    'upper-roof': ['屋盖遮护顶层空间，坡面将雨水引向檐口，减轻雨淋。', 'The upper roof shelters the top storey and directs rainwater down its sloping surfaces.']
});

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const assetUrl = (file) => new URL(`${ASSET_ROOT}${file}`, import.meta.url).href;

function createStage(workspace, groups) {
    const stage = document.createElement('section');
    stage.id = 'huanglou-model-stage';
    stage.dataset.huanglouAssembly = 'true';
    stage.setAttribute('aria-label', '黄楼七组构件三维拼装');

    const rackPanel = document.createElement('div');
    rackPanel.className = 'assembly-rack-panel';
    rackPanel.setAttribute('aria-hidden', 'true');
    stage.appendChild(rackPanel);

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', '黄楼七组构件三维模型');
    stage.appendChild(canvas);

    const caption = document.createElement('div');
    caption.className = 'model-stage-caption';
    caption.innerHTML = '<span>黄楼营造 · 分层构件</span><small>HUANGLOU ASSEMBLY · SECTIONAL PARTS</small>';
    stage.appendChild(caption);

    const history = document.createElement('ol');
    history.className = 'assembly-history';
    history.setAttribute('aria-label', '拼装顺序');
    groups.forEach((group, index) => {
        const [label, labelEn] = COPY[group.id] || [group.label, group.label];
        const item = document.createElement('li');
        item.dataset.groupId = group.id;
        item.innerHTML = `<strong>${index + 1}. ${label}</strong><small>${labelEn}</small>`;
        history.appendChild(item);
    });
    stage.appendChild(history);

    const rack = document.createElement('div');
    rack.className = 'assembly-rack';
    rack.setAttribute('aria-label', '待放置构件');
    groups.forEach((group, index) => {
        const [label, labelEn] = COPY[group.id] || [group.label, group.label];
        const piece = document.createElement('button');
        piece.type = 'button';
        piece.className = 'assembly-piece';
        piece.dataset.groupId = group.id;
        piece.dataset.groupIndex = String(index);
        piece.setAttribute('aria-label', `第 ${index + 1} 步：${label}，${labelEn}`);
        piece.innerHTML = `<span class="assembly-piece-viewport" aria-hidden="true"></span><span>${index + 1}. ${label}<br><small>${labelEn}</small></span>`;
        rack.appendChild(piece);
    });
    stage.appendChild(rack);

    const notes = document.createElement('ol');
    notes.className = 'assembly-notes';
    notes.setAttribute('aria-label', '已完成构件说明');
    notes.setAttribute('aria-live', 'polite');
    notes.setAttribute('aria-relevant', 'additions');
    groups.forEach((group) => {
        const [noteZh, noteEn] = PART_NOTES[group.id] || ['', ''];
        const item = document.createElement('li');
        item.className = 'assembly-slot-note';
        item.dataset.groupId = group.id;
        item.hidden = true;
        const copyZh = document.createElement('p');
        copyZh.className = 'part-copy-zh';
        copyZh.textContent = noteZh;
        const copyEn = document.createElement('p');
        copyEn.className = 'part-copy-en';
        copyEn.lang = 'en';
        copyEn.textContent = noteEn;
        item.append(copyZh, copyEn);
        notes.appendChild(item);
    });
    stage.appendChild(notes);

    const buildArea = document.createElement('div');
    buildArea.className = 'assembly-build-area';
    buildArea.tabIndex = 0;
    buildArea.setAttribute('role', 'application');
    buildArea.setAttribute('aria-label', '黄楼拼装区域。单手滑动旋转，双手张合缩放。');
    const modelViewport = document.createElement('div');
    modelViewport.className = 'assembly-model-viewport';
    buildArea.appendChild(modelViewport);
    stage.appendChild(buildArea);

    const guide = document.createElement('div');
    guide.className = 'cloud-guide assembly-first-guide active';
    guide.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50,85 C20,85 10,60 30,45 C20,25 50,20 50,35 C50,20 80,25 70,45 C90,60 80,85 50,85 Z"/><path d="M42,60 Q50,70 58,60"/></svg><span class="vertical-text-box">依次建造</span>';
    stage.appendChild(guide);

    const dragPreview = document.createElement('div');
    dragPreview.className = 'assembly-drag-preview';
    dragPreview.hidden = true;
    stage.appendChild(dragPreview);

    const controls = document.createElement('div');
    controls.className = 'assembly-controls';
    controls.innerHTML = '<button type="button" data-zoom="out" aria-label="缩小模型">−</button><output aria-label="当前缩放倍数">100%</output><button type="button" data-zoom="in" aria-label="放大模型">＋</button>';
    stage.appendChild(controls);

    const feedback = document.createElement('p');
    feedback.className = 'assembly-feedback';
    feedback.setAttribute('aria-live', 'polite');
    stage.appendChild(feedback);

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'assembly-next';
    next.hidden = true;
    next.textContent = '阅毕，进入下一章';
    next.setAttribute('aria-label', '黄楼拼装完成，进入下一章');
    stage.appendChild(next);

    workspace.appendChild(stage);
    return { stage, canvas, history, rack, buildArea, modelViewport, guide, dragPreview, controls, feedback, next, notes };
}

function materialiseGroups(manifest, loadedScenes) {
    const parts = new Map();

    for (const definition of manifest.groups) {
        const part = new THREE.Group();
        part.name = `huanglou-part-${definition.id}`;
        part.userData.groupId = definition.id;

        for (const member of definition.members) {
            const entry = loadedScenes.get(member.source);
            if (!entry) throw new Error(`未载入模型源：${member.source}`);
            for (const nodeIndex of member.nodeIndices) {
                const node = entry.rootNodes.get(nodeIndex);
                if (!node) throw new Error(`模型节点缺失：${member.source}:${nodeIndex}`);
                // Each manifest index is a scene root. Moving it keeps every descendant intact.
                part.add(node);
            }
        }
        parts.set(definition.id, part);
    }

    return parts;
}

// Warm the browser HTTP cache only. Never decode during playback or retain GLB buffers.
let warming = false, warmQueue;
export async function warmNext(signal) {
    if (warming || signal.aborted) return false;
    warming = true;
    try {
        if (!warmQueue) {
            const manifest = await readAsset('huanglou-assembly-parts.json', 'json', signal);
            warmQueue = Object.values(manifest.sources).map(item => item.file);
        }
        if (!warmQueue.length) return true;
        const response = await fetch(assetUrl(warmQueue[0]), { signal, priority: 'low', cache: 'force-cache' });
        if (!response.ok) return true;
        await response.arrayBuffer();
        warmQueue.shift();
        return !warmQueue.length;
    } finally { warming = false; }
}

// Retry transient failures once, but never repeat a cancelled request or a bad model parse.
async function readAsset(file, type, signal) {
    for (let attempt = 0; ; attempt++) {
        try {
            const response = await fetch(assetUrl(file), { signal, cache: attempt ? 'reload' : 'default' });
            if (!response.ok) throw Object.assign(new Error(`${file}: HTTP ${response.status}`), { status: response.status });
            return await response[type]();
        } catch (error) {
            if (signal?.aborted || attempt || (error.status && error.status < 500 && ![408,429].includes(error.status))) throw error;
            await new Promise(resolve => setTimeout(resolve, 600));
        }
    }
}

async function loadSources(manifest, signal) {
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath(new URL('./vendor/three-0.161.0/examples/jsm/libs/draco/', import.meta.url).href);
    draco.setWorkerLimit(Math.min(4, Math.max(1, Math.floor((navigator.hardwareConcurrency || 4) / 2))));
    loader.setDRACOLoader(draco);
    const entries = await Promise.allSettled(Object.entries(manifest.sources).map(async ([source, details]) => {
        const bytes = await readAsset(details.file, 'arrayBuffer', signal);
        signal?.throwIfAborted();
        const gltf = await loader.parseAsync(bytes, new URL('.', assetUrl(details.file)).href);
        const expectedIndices = new Set(
            manifest.groups.flatMap((group) => group.members
                .filter((member) => member.source === source)
                .flatMap((member) => member.nodeIndices))
        );
        if (expectedIndices.size !== details.rootNodeCount) {
            throw new Error(`${details.file} 清单根节点数量异常（${expectedIndices.size}/${details.rootNodeCount}）`);
        }
        const rootNodes = new Map();
        // Some GLTF exporters share an Object3D wrapper, so scene.children is not a
        // reliable way to recover every source root.  GLTFLoader's node dependency is.
        await Promise.all([...expectedIndices].map(async (nodeIndex) => {
            rootNodes.set(nodeIndex, await gltf.parser.getDependency('node', nodeIndex));
        }));
        if (rootNodes.size !== details.rootNodeCount) {
            throw new Error(`${details.file} 根节点数量异常（${rootNodes.size}/${details.rootNodeCount}）`);
        }
        return [source, { rootNodes }];
    }));
    draco.dispose();
    const failed = entries.find((entry) => entry.status === 'rejected');
    if (failed) {
        disposeModels(entries.filter((entry) => entry.status === 'fulfilled').flatMap((entry) => [...entry.value[1].rootNodes.values()]));
        throw failed.reason;
    }
    return new Map(entries.map((entry) => entry.value));
}

function disposeModels(roots) {
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    for (const root of roots) root.traverse((node) => {
        if (node.geometry) geometries.add(node.geometry);
        for (const material of (Array.isArray(node.material) ? node.material : [node.material])) {
            if (!material) continue;
            materials.add(material);
            Object.values(material).forEach((value) => { if (value?.isTexture) textures.add(value); });
        }
    });
    textures.forEach((value) => value.dispose());
    materials.forEach((value) => value.dispose());
    geometries.forEach((value) => value.dispose());
}

function makeRenderer(canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    return renderer;
}

function addLighting(scene) {
    scene.add(new THREE.HemisphereLight(0xf6f0df, 0x53655b, 2.5));
    const key = new THREE.DirectionalLight(0xfff3d5, 2.5);
    key.position.set(20, 32, 35);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xb4c8bd, 1.1);
    fill.position.set(-25, 15, -10);
    scene.add(fill);
}

function createPartView(part) {
    const scene = new THREE.Scene();
    addLighting(scene);
    // Clone only the hierarchy; meshes keep the original geometry and materials.
    const clone = part.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const wrapper = new THREE.Group();
    wrapper.add(clone);
    wrapper.position.copy(center).multiplyScalar(-1);
    scene.add(wrapper);
    const radius = Math.max(size.length(), 1);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, radius * 5);
    camera.position.set(.65, .5, 1).normalize().multiplyScalar(radius * 2);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld(true);
    const projected = new THREE.Box3();
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
        projected.expandByPoint(new THREE.Vector3(x, y, z).sub(center).applyMatrix4(camera.matrixWorldInverse));
    }
    const extent = projected.getSize(new THREE.Vector3());
    return { scene, camera, fit(aspect) {
        const height = Math.max(extent.y, extent.x / aspect) * 1.12;
        camera.left = -height * aspect / 2;
        camera.right = height * aspect / 2;
        camera.top = height / 2;
        camera.bottom = -height / 2;
        camera.updateProjectionMatrix();
    } };
}

export async function mountAssembly({ workspace, target, onNext, onComplete, signal }) {
    if (!workspace || !target) throw new Error('黄楼拼装容器不可用');
    workspace.querySelectorAll('[data-huanglou-assembly="true"]').forEach((node) => node.remove());

    const manifest = await readAsset('huanglou-assembly-parts.json', 'json', signal);
    if (!Array.isArray(manifest.groups) || manifest.groups.length !== 7) {
        throw new Error('拼装清单必须包含完整的七组构件');
    }

    const loadedScenes = await loadSources(manifest, signal);
    if (signal?.aborted) {
        disposeModels([...loadedScenes.values()].flatMap((entry) => [...entry.rootNodes.values()]));
        throw new DOMException('拼装视图已关闭', 'AbortError');
    }
    const ui = createStage(workspace, manifest.groups);
    ui.stage.dataset.dragState = 'idle';
    let renderer;
    try {
        renderer = makeRenderer(ui.canvas);
    } catch (error) {
        ui.stage.remove();
        disposeModels([...loadedScenes.values()].flatMap((entry) => [...entry.rootNodes.values()]));
        throw error;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 400);
    addLighting(scene);

    let disposed = false;
    let scrollLocked = false;
    let scrollOrigin = null;
    let alignmentRun = null;
    let raf = 0;
    let currentIndex = 0;
    let dragState = null;
    const activePointers = new Map();
    const cameraState = { yaw: 0.46, pitch: 0.2, zoom: 1.25, orbit: null, pinch: null };
    const removers = [];
    const parts = materialiseGroups(manifest, loadedScenes);
    const partViews = manifest.groups.map((group) => createPartView(parts.get(group.id)));
    const pieceButtons = [...ui.rack.querySelectorAll('.assembly-piece')];
    const rackViewports = pieceButtons.map((button) => button.querySelector('.assembly-piece-viewport'));
    const model = new THREE.Group();
    model.name = 'huanglou-seven-part-model';
    manifest.groups.forEach((group) => model.add(parts.get(group.id)));
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const largestSide = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(largestSide) || largestSide <= 0) throw new Error('模型边界无效');
    model.scale.setScalar(15.4 / largestSide);
    model.position.copy(center).multiplyScalar(-model.scale.x);
    scene.add(model);

    // Allow Box3 to measure the complete building first; only the current step is visible afterwards.
    const setVisibility = () => {
        manifest.groups.forEach((group, index) => {
            const part = parts.get(group.id);
            const isPlaced = index < currentIndex;
            part.visible = isPlaced;
            part.position.set(0, 0, 0);
        });
    };

    const getCurrentPart = () => parts.get(manifest.groups[currentIndex]?.id);
    const zoomOutput = ui.controls.querySelector('output');
    const updateCamera = () => {
        const radius = 30 / cameraState.zoom;
        camera.position.set(
            Math.sin(cameraState.yaw) * radius,
            7 + Math.sin(cameraState.pitch) * radius * 0.75,
            Math.cos(cameraState.yaw) * radius
        );
        camera.lookAt(0, 0, 0);
        zoomOutput.value = `${Math.round(cameraState.zoom * 100)}%`;
        zoomOutput.textContent = zoomOutput.value;
        ui.controls.querySelector('[data-zoom="in"]').disabled = cameraState.zoom >= ORBIT_LIMITS.zoomMax;
        ui.controls.querySelector('[data-zoom="out"]').disabled = cameraState.zoom <= ORBIT_LIMITS.zoomMin;
        ui.stage.dataset.zoom = String(cameraState.zoom);
        ui.stage.dataset.yaw = String(cameraState.yaw);
        ui.stage.dataset.pitch = String(cameraState.pitch);
    };

    let stageWidth = 0;
    let stageHeight = 0;
    const resize = () => {
        const rect = ui.stage.getBoundingClientRect();
        const width = Math.max(1, Math.round(rect.width));
        const height = Math.max(1, Math.round(rect.height));
        // Cache CSS pixels; canvas.width is in device pixels when DPR > 1.
        if (stageWidth !== width || stageHeight !== height) {
            stageWidth = width;
            stageHeight = height;
            renderer.setSize(width, height, false);
        }
        const modelRect = ui.modelViewport.getBoundingClientRect();
        const viewWidth = Math.max(1, modelRect.width);
        // Keep the vertical projection tied to the original 45 × 41.2 framing.
        // The enlarged assembly viewport reveals more width; a small downward
        // view offset lifts the model within it so the base stays in frame.
        const framingHeight = viewWidth * 41.2 / 45;
        const liftOffset = viewWidth * 3.5 / 49;
        camera.setViewOffset(viewWidth, framingHeight, 0, liftOffset, viewWidth, Math.max(1, modelRect.height));
    };

    const updateUi = (message) => {
        const isFinished = currentIndex >= manifest.groups.length;
        ui.guide.hidden = currentIndex !== 0;
        ui.guide.classList.toggle('active', currentIndex === 0);
        ui.stage.dataset.currentStep = String(Math.min(currentIndex + 1, manifest.groups.length));
        ui.stage.dataset.placedCount = String(currentIndex);
        ui.history.querySelectorAll('li').forEach((item, index) => {
            item.hidden = index > currentIndex;
            item.classList.toggle('is-complete', index < currentIndex);
            item.classList.toggle('is-current', !isFinished && index === currentIndex);
        });
        ui.notes.querySelectorAll('.assembly-slot-note').forEach((item, index) => {
            // 完成数量是唯一显现条件，拖动中、取消和无效落点均不提前显示。
            item.hidden = index >= currentIndex;
        });
        ui.rack.querySelectorAll('.assembly-piece').forEach((button, index) => {
            const isCurrent = !isFinished && index === currentIndex;
            button.disabled = !isCurrent;
            button.classList.toggle('is-current', isCurrent);
            button.classList.toggle('is-placed', index < currentIndex);
            button.setAttribute('aria-current', isCurrent ? 'step' : 'false');
        });
        if (isFinished) {
            ui.feedback.textContent = '七组构件已按承接关系合拢。可拖动画面观察，并用双手张合查看细部。';
            ui.next.hidden = false;
        } else {
            const [label, labelEn] = COPY[manifest.groups[currentIndex].id] || [manifest.groups[currentIndex].label, manifest.groups[currentIndex].label];
            ui.feedback.textContent = message || `请将第 ${currentIndex + 1} 组「${label} · ${labelEn}」拖至中央拼装区。`;
        }
    };

    const completeCurrentPart = () => {
        if (currentIndex >= manifest.groups.length) return;
        const part = getCurrentPart();
        if (!part) return;
        part.position.set(0, 0, 0);
        currentIndex += 1;
        invalidate();
        setVisibility();
        updateUi();
        if (currentIndex === manifest.groups.length) onComplete?.();
    };

    const isOverBuildArea = (clientX, clientY) => {
        const rect = ui.modelViewport.getBoundingClientRect();
        return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    };

    const remove = (element, event, handler, options) => {
        element.addEventListener(event, handler, options);
        removers.push(() => element.removeEventListener(event, handler, options));
    };

    const movePreview = (x, y) => {
        const rect = ui.stage.getBoundingClientRect();
        ui.dragPreview.style.left = `${x - rect.left}px`;
        ui.dragPreview.style.top = `${y - rect.top}px`;
    };
    const clearDrag = () => {
        const previous = dragState;
        if (previous) { rackViewports[currentIndex].style.opacity = ''; invalidate(); }
        dragState = null;
        previous?.button.classList.remove('is-dragging');
        if (previous?.button.hasPointerCapture?.(previous.pointerId)) previous.button.releasePointerCapture(previous.pointerId);
        ui.dragPreview.hidden = true;
        ui.buildArea.classList.remove('is-drop-target');
        ui.stage.dataset.dragState = 'idle';
    };
    const returnToRack = () => {
        if (!dragState || dragState.phase === 'returning') return;
        dragState.phase = 'returning';
        invalidate();
        dragState.returnedAt = performance.now();
        dragState.returnX = dragState.x;
        dragState.returnY = dragState.y;
        ui.stage.dataset.dragState = 'returning';
        ui.buildArea.classList.remove('is-drop-target');
        updateUi('放置位置不合适，构件已返回左侧。请拖入中央画口。');
    };

    ui.rack.querySelectorAll('.assembly-piece').forEach((button) => {
        const index = Number(button.dataset.groupIndex);
        remove(button, 'pointerdown', (event) => {
            if (scrollLocked || index !== currentIndex || dragState || activePointers.size || event.button !== 0 || event.isPrimary === false) return;
            dragState = { button, pointerId: event.pointerId, phase: 'dragging', moved: false,
                startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY };
            rackViewports[index].style.opacity = '0';
            ui.dragPreview.hidden = false;
            invalidate();
            movePreview(event.clientX, event.clientY);
            ui.stage.dataset.dragState = 'dragging';
            button.classList.add('is-dragging');
            button.setPointerCapture?.(event.pointerId);
            event.preventDefault();
        });
        remove(button, 'pointermove', (event) => {
            if (!dragState || dragState.pointerId !== event.pointerId || dragState.phase !== 'dragging') return;
            invalidate();
            dragState.x = event.clientX;
            dragState.y = event.clientY;
            dragState.moved ||= Math.hypot(event.clientX - dragState.startX, event.clientY - dragState.startY) >= 6;
            movePreview(event.clientX, event.clientY);
            const over = isOverBuildArea(event.clientX, event.clientY);
            ui.buildArea.classList.toggle('is-drop-target', over);
        });
        remove(button, 'pointerup', (event) => {
            if (!dragState || dragState.pointerId !== event.pointerId || dragState.phase !== 'dragging') return;
            const shouldPlace = dragState.moved && isOverBuildArea(event.clientX, event.clientY);
            if (shouldPlace) { clearDrag(); completeCurrentPart(); }
            else returnToRack();
        });
        ['pointercancel', 'lostpointercapture'].forEach((type) => remove(button, type, (event) => {
            if (dragState?.pointerId === event.pointerId) returnToRack();
        }));
        // Pointer clicks follow pointerup, including failed drops. Only keyboard/AT activation places directly.
        remove(button, 'click', (event) => {
            if (!scrollLocked && event.detail === 0 && !event.pointerType && index === currentIndex && !dragState) {
                completeCurrentPart();
                (pieceButtons[currentIndex] || ui.next).focus();
            }
        });
    });

    const updateZoom = (factor) => {
        if (scrollLocked) return;
        invalidate();
        cameraState.zoom = clamp(cameraState.zoom * factor, ORBIT_LIMITS.zoomMin, ORBIT_LIMITS.zoomMax);
    };
    remove(ui.controls, 'click', (event) => {
        const action = event.target.closest('button')?.dataset.zoom;
        if (action === 'in') updateZoom(1.08);
        if (action === 'out') updateZoom(0.92);
    });

    remove(ui.buildArea, 'wheel', (event) => {
        event.preventDefault();
        if (!event.deltaY || dragState) return;
        updateZoom(event.deltaY > 0 ? 0.92 : 1.08);
    }, { passive: false });

    const resetOrbit = () => { cameraState.orbit = null; cameraState.pinch = null; };
    const rebaseGesture = () => {
        resetOrbit();
        const [first, second] = [...activePointers.values()];
        if (activePointers.size === 1) {
            cameraState.orbit = { ...first, yaw: cameraState.yaw, pitch: cameraState.pitch };
        } else if (activePointers.size === 2) {
            cameraState.pinch = { distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)), zoom: cameraState.zoom };
        }
    };
    remove(ui.buildArea, 'pointerdown', (event) => {
        if (scrollLocked || dragState || event.button !== 0) return;
        ui.buildArea.setPointerCapture?.(event.pointerId);
        activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        rebaseGesture();
        event.preventDefault();
    });
    remove(ui.buildArea, 'pointermove', (event) => {
        if (!activePointers.has(event.pointerId)) return;
        activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (activePointers.size === 2 && cameraState.pinch) {
            const [first, second] = [...activePointers.values()];
            const distance = Math.hypot(first.x - second.x, first.y - second.y);
            invalidate();
            cameraState.zoom = clamp(cameraState.pinch.zoom * distance / Math.max(1, cameraState.pinch.distance), ORBIT_LIMITS.zoomMin, ORBIT_LIMITS.zoomMax);
            return;
        }
        if (activePointers.size !== 1 || !cameraState.orbit) return;
        invalidate();
        cameraState.yaw = clamp(cameraState.orbit.yaw - (event.clientX - cameraState.orbit.x) * 0.008, ORBIT_LIMITS.yawMin, ORBIT_LIMITS.yawMax);
        cameraState.pitch = clamp(cameraState.orbit.pitch + (event.clientY - cameraState.orbit.y) * 0.006, ORBIT_LIMITS.pitchMin, ORBIT_LIMITS.pitchMax);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((eventName) => remove(ui.buildArea, eventName, (event) => {
        if (!activePointers.delete(event.pointerId)) return;
        rebaseGesture();
    }));
    const cancelInteraction = () => {
        clearDrag();
        const ids = [...activePointers.keys()];
        activePointers.clear();
        resetOrbit();
        ids.forEach((id) => { if (ui.buildArea.hasPointerCapture?.(id)) ui.buildArea.releasePointerCapture(id); });
    };
    remove(window, 'blur', cancelInteraction);
    remove(document, 'visibilitychange', () => { if (document.hidden) cancelInteraction(); });
    remove(ui.next, 'click', () => onNext?.());

    // One coalesced frame per interaction; no timer runs on a stationary model.
    let rendering = true, rackDirty = true;
    function invalidate() {
        if (!raf && !disposed && rendering && !document.hidden) raf = requestAnimationFrame(render);
    }
    function layoutChanged() { rackDirty = true; invalidate(); }
    remove(window, 'resize', layoutChanged);
    remove(document, 'visibilitychange', invalidate);
    remove(ui.canvas, 'webglcontextrestored', layoutChanged);
    const resizeObserver = new ResizeObserver(layoutChanged);
    resizeObserver.observe(ui.modelViewport);
    resizeObserver.observe(rackViewports[0]);
    resizeObserver.observe(ui.stage);
    setVisibility();
    updateUi();
    const drawView = (element, viewScene, viewCamera, fit) => {
        const stageRect = ui.stage.getBoundingClientRect();
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const left = Math.max(rect.left, stageRect.left);
        const right = Math.min(rect.right, stageRect.right);
        const top = Math.max(rect.top, stageRect.top);
        const bottom = Math.min(rect.bottom, stageRect.bottom);
        if (right <= left || bottom <= top) return;
        fit?.(rect.width / rect.height);
        renderer.setViewport(rect.left - stageRect.left, stageRect.bottom - rect.bottom, rect.width, rect.height);
        renderer.setScissor(left - stageRect.left, stageRect.bottom - bottom, right - left, bottom - top);
        renderer.clearDepth();
        renderer.render(viewScene, viewCamera);
    };
    renderer.autoClear = false;
    // Cache each fixed-angle thumbnail at its actual pixel size. The drag view stays 3D.
    const thumbs = rackViewports.map(slot => {
        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'width:100%;height:100%;pointer-events:none';
        slot.appendChild(canvas);
        return canvas;
    });
    const refreshRack = () => {
        const ratio = renderer.getPixelRatio();
        rackDirty = false;
        partViews.forEach((view, i) => {
            if (i < currentIndex) return;
            const {width, height} = rackViewports[i].getBoundingClientRect();
            if (!width || !height) { rackDirty = true; return; }
            const thumb = thumbs[i];
            thumb.width = Math.max(1, Math.round(width * ratio));
            thumb.height = Math.max(1, Math.round(height * ratio));
            view.fit(width / height);
            renderer.setViewport(0, 0, width, height);
            renderer.setScissor(0, 0, width, height);
            renderer.clear();
            renderer.render(view.scene, view.camera);
            thumb.getContext('2d').drawImage(ui.canvas, 0, ui.canvas.height - thumb.height,
                thumb.width, thumb.height, 0, 0, thumb.width, thumb.height);
        });
    };
    const renderFrame = ({ modelOnly = false } = {}) => {
        if (disposed) return;
        if (dragState?.phase === 'returning') {
            const home = dragState.button.getBoundingClientRect();
            const progress = clamp((performance.now() - dragState.returnedAt) / 240, 0, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            movePreview(dragState.returnX + (home.left + home.width / 2 - dragState.returnX) * ease,
                dragState.returnY + (home.top + home.height / 2 - dragState.returnY) * ease);
            if (progress >= 1) clearDrag();
        }
        resize();
        updateCamera();
        if (rackDirty && !modelOnly) { renderer.setScissorTest(true); refreshRack(); }
        renderer.setScissorTest(false);
        renderer.clear();
        renderer.setScissorTest(true);
        drawView(ui.modelViewport, scene, camera);
        if (!modelOnly && !ui.dragPreview.hidden && partViews[currentIndex]) {
            const view = partViews[currentIndex];
            drawView(ui.dragPreview, view.scene, view.camera, view.fit);
        }
    };
    const render = () => {
        raf = 0;
        if (disposed || !rendering) return;
        if (!document.hidden) renderFrame();
        if (dragState?.phase === 'returning') invalidate();
    };
    invalidate();

    // Capture and the painting share the full app coordinate system. This camera
    // always belongs to the live, user-rotated GLB assembled above.
    const poseClock = (duration, draw, poseSignal) => new Promise((resolve, reject) => {
        let frame = 0, elapsed = 0, previous = null;
        const cleanup = () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', reset); poseSignal.removeEventListener('abort', abort); };
        const reset = () => { previous = null; };
        const abort = () => { cleanup(); reject(new DOMException('Alignment cancelled', 'AbortError')); };
        const tick = now => {
            if (!document.hidden) {
                if (previous !== null) elapsed += Math.min(50, Math.max(0, now - previous));
                previous = now;
                draw(duration ? Math.min(1, elapsed / duration) : 1);
            } else previous = null;
            if (!document.hidden && elapsed >= duration) { cleanup(); resolve(); }
            else frame = requestAnimationFrame(tick);
        };
        if (poseSignal.aborted) return abort();
        document.addEventListener('visibilitychange', reset);
        poseSignal.addEventListener('abort', abort, { once: true });
        if (!duration && !document.hidden) { draw(1); cleanup(); resolve(); }
        else frame = requestAnimationFrame(tick);
    });
    const view = {
        get cameraState() { return Object.freeze({ yaw: cameraState.yaw, pitch: cameraState.pitch, zoom: cameraState.zoom }); },
        async prepareScrollPose({ duration = 1600, signal: poseSignal = signal, clock = poseClock } = {}) {
            if (disposed) throw new DOMException('Assembly disposed', 'AbortError');
            if (currentIndex !== manifest.groups.length) throw new Error('请先完成七组构件拼装');
            alignmentRun?.abort();
            const run = alignmentRun = new AbortController();
            const abort = () => run.abort();
            if (poseSignal?.aborted) run.abort();
            poseSignal?.addEventListener('abort', abort, { once: true });
            cancelInteraction();
            scrollLocked = true;
            const appWidth = document.getElementById('app').getBoundingClientRect().width;
            const start = { yaw: cameraState.yaw, pitch: cameraState.pitch, zoom: cameraState.zoom,
                left: (ui.buildArea.getBoundingClientRect().left - ui.stage.getBoundingClientRect().left) / appWidth * 100 };
            scrollOrigin ||= { ...start, styleLeft: ui.buildArea.style.left };
            ui.stage.dataset.scrollPhase = 'aligning';
            try {
                await clock(duration, p => {
                    const t = p * p * (3 - 2 * p);
                    cameraState.yaw = start.yaw + (-.30 - start.yaw) * t;
                    cameraState.pitch = start.pitch + (-.18 - start.pitch) * t;
                    cameraState.zoom = start.zoom + (1.10 - start.zoom) * t;
                    ui.buildArea.style.left = `${start.left + (25.5 - start.left) * t}cqw`;
                    ui.stage.dataset.alignmentProgress = String(p);
                    renderFrame({ modelOnly: true });
                }, run.signal);
                if (disposed || run.signal.aborted) throw new DOMException('Alignment cancelled', 'AbortError');
                renderFrame({ modelOnly: true });
                ui.stage.dataset.scrollPhase = 'aligned';
                return view.cameraState;
            } finally {
                poseSignal?.removeEventListener('abort', abort);
                if (alignmentRun === run) alignmentRun = null;
            }
        },
        captureScrollFrame({ width, height } = {}) {
            if (disposed) throw new DOMException('Assembly disposed', 'AbortError');
            if (currentIndex !== manifest.groups.length) throw new Error('请先完成七组构件拼装');
            renderFrame({ modelOnly: true });
            const appRect = document.getElementById('app').getBoundingClientRect();
            const stageRect = ui.stage.getBoundingClientRect();
            const capture = document.createElement('canvas');
            capture.width = Math.max(1, Math.round(width || appRect.width));
            capture.height = Math.max(1, Math.round(height || appRect.height));
            const context = capture.getContext('2d');
            context.drawImage(ui.canvas, (stageRect.left - appRect.left) / appRect.width * capture.width,
                (stageRect.top - appRect.top) / appRect.height * capture.height,
                stageRect.width / appRect.width * capture.width, stageRect.height / appRect.height * capture.height);
            return capture.toDataURL('image/png');
        },
        setScrollOpacity(value) { ui.canvas.style.opacity = String(clamp(value, 0, 1)); },
        restoreScrollPose() {
            alignmentRun?.abort();
            if (disposed) return;
            scrollLocked = false;
            if (scrollOrigin) {
                Object.assign(cameraState, { yaw: scrollOrigin.yaw, pitch: scrollOrigin.pitch, zoom: scrollOrigin.zoom });
                ui.buildArea.style.left = scrollOrigin.styleLeft;
                scrollOrigin = null;
            }
            ui.canvas.style.opacity = '';
            delete ui.stage.dataset.scrollPhase;
            delete ui.stage.dataset.alignmentProgress;
            view.setRendering(true);
            renderFrame();
        },
        setRendering(enabled) {
            if (disposed || rendering === enabled) return;
            rendering = enabled;
            if (enabled) render();
            else { cancelAnimationFrame(raf); raf = 0; }
        },
        dispose() {
            if (disposed) return;
            disposed = true;
            alignmentRun?.abort();
            cancelAnimationFrame(raf);
            cancelInteraction();
            resizeObserver.disconnect();
            removers.splice(0).forEach((removeListener) => removeListener());
            renderer.dispose();
            disposeModels(parts.values());
            ui.stage.remove();
        }
    };
    if (signal) remove(signal, 'abort', () => view.dispose(), { once: true });
    return view;
}
