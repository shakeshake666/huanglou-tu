// Compact physical-member explosion for the two dense bracket sets. Small
// X/Z staggers let neighbouring timbers share a height instead of stacking
// every overlapping footprint into one very tall column.
export function planCompactExplosion(input, options = {}) {
    if (!Array.isArray(input) || !input.length || new Set(input.map(p => p.id)).size !== input.length ||
        input.some(p => !p.id || !Array.isArray(p.min) || !Array.isArray(p.max) || p.min.length !== 3 || p.max.length !== 3 ||
            p.min.some((v, i) => !Number.isFinite(v) || !Number.isFinite(p.max[i]) || p.max[i] < v))) {
        throw new Error('紧凑爆炸布局的构件边界不完整。');
    }
    const baseMin = [0, 1, 2].map(axis => Math.min(...input.map(p => p.min[axis])));
    const baseMax = [0, 1, 2].map(axis => Math.max(...input.map(p => p.max[axis])));
    const baseSize = baseMax.map((value, axis) => value - baseMin[axis]);
    if (baseSize.some(v => v <= 0)) throw new Error('紧凑爆炸布局的模型尺寸无效。');
    const gapFraction = options.gapFraction ?? .012;
    const staggerFraction = options.staggerFraction ?? .25;
    const displacementPenalty = options.displacementPenalty ?? .1;
    if (!(gapFraction > 0 && gapFraction <= .05 && staggerFraction > 0 && staggerFraction <= .4 && displacementPenalty >= 0)) {
        throw new Error('紧凑爆炸布局参数超出允许范围。');
    }
    const gap = baseSize[1] * gapFraction;
    const entries = input.map(p => ({ ...p, midpointY: (p.min[1] + p.max[1]) / 2 }))
        .sort((a, b) => a.midpointY - b.midpointY || a.id.localeCompare(b.id));
    const axisGap = (a, b, axis) => Math.max(0, a.min[axis] - b.max[axis], b.min[axis] - a.max[axis]);
    const laneSteps = [0, -.5, .5, -1, 1];
    const candidates = laneSteps.flatMap(x => laneSteps.map(z => [x * baseSize[0] * staggerFraction, z * baseSize[2] * staggerFraction]));
    const placed = [];
    let band = -1, bandStart = -Infinity, conflictPairCount = 0;
    for (const entry of entries) {
        if (entry.midpointY - bandStart > baseSize[1] * .06) { band += 1; bandStart = entry.midpointY; }
        let best;
        for (const [dx, dz] of candidates) {
            const footprint = { min: [entry.min[0] + dx, entry.min[1], entry.min[2] + dz],
                max: [entry.max[0] + dx, entry.max[1], entry.max[2] + dz] };
            let bottom = entry.min[1], conflicts = 0;
            for (const previous of placed) {
                if (axisGap(footprint, previous.expanded, 0) >= gap || axisGap(footprint, previous.expanded, 2) >= gap) continue;
                // Keep original bottom-to-top order whenever two footprints
                // still overlap after the small stagger.
                bottom = Math.max(bottom, previous.expanded.max[1] + gap);
                conflicts += 1;
            }
            const top = bottom + entry.max[1] - entry.min[1];
            const score = top + Math.hypot(dx / baseSize[0], dz / baseSize[2]) * baseSize[1] * displacementPenalty;
            if (!best || score < best.score - 1e-12) best = { score, dx, dz, bottom, conflicts };
        }
        const offset = [best.dx, best.bottom - entry.min[1], best.dz];
        placed.push({ id: entry.id, groupId: entry.groupId, band, base: { min: entry.min.slice(), max: entry.max.slice() },
            targetOffset: offset,
            expanded: { min: entry.min.map((v, i) => v + offset[i]), max: entry.max.map((v, i) => v + offset[i]) } });
        conflictPairCount += best.conflicts;
    }
    const spacing = spaceReadingTiers(placed, options.chapter, baseSize, gap);
    const low = [0, 1, 2].map(axis => Math.min(...placed.map(p => p.expanded.min[axis])));
    const high = [0, 1, 2].map(axis => Math.max(...placed.map(p => p.expanded.max[axis])));
    const centreShift = low.map((v, axis) => (v + high[axis] - baseMin[axis] - baseMax[axis]) / 2);
    const tiers = [];
    for (const entry of placed) {
        entry.targetOffset = entry.targetOffset.map((v, i) => v - centreShift[i]);
        entry.expanded = { min: entry.base.min.map((v, i) => v + entry.targetOffset[i]),
            max: entry.base.max.map((v, i) => v + entry.targetOffset[i]) };
        let tier = tiers.findIndex(v => Math.abs(v - entry.expanded.min[1]) < gap * .01);
        if (tier < 0) { tier = tiers.length; tiers.push(entry.expanded.min[1]); }
        entry.tier = tier;
    }
    let minimumClearance = Infinity;
    for (let i = 0; i < placed.length; i += 1) for (const previous of placed.slice(0, i)) {
        minimumClearance = Math.min(minimumClearance, Math.hypot(...[0, 1, 2].map(axis => axisGap(placed[i].expanded, previous.expanded, axis))));
    }
    if (!(minimumClearance >= gap - 1e-7)) throw new Error('紧凑爆炸布局仍有接触的木件。');
    return { coordinateSystem: 'rig-local before rotation',
        strategy: spacing ? 'aligned reading tiers with equal clear gaps' : 'compact stagger', spacing,
        gap, gapFraction, staggerFraction, displacementPenalty, minimumClearance,
        bandCount: band + 1, verticalTierCount: tiers.length,
        baseWidth: baseSize[0], baseHeight: baseSize[1], baseDepth: baseSize[2],
        expandedWidth: high[0] - low[0], expandedHeight: high[1] - low[1], expandedDepth: high[2] - low[2],
        maxHorizontalDisplacement: Math.max(...placed.map(p => Math.hypot(p.targetOffset[0], p.targetOffset[2]))),
        centreShift, independentPhysicalNodes: placed.length, conflictPairCount, groups: placed };
}

// Keep the original physical groups and the assembly pose. Only the exploded
// reading positions of the two dense exhibits are arranged on new shelves.
function spaceReadingTiers(placed, chapter, size, clearance) {
    if (chapter !== 1 && chapter !== 2) return null;
    const corner = chapter === 1;
    // IDs refer to the authored interaction groups, not the order of the tray.
    // Mirror supports on a given storey read as one row. The diagonal members
    // of the corner bracket need separate levels because their footprints cross.
    const tierByGroup = corner ? [0,1,2,2,3,5,5,5,6,6,7,7,11,8,8,8,9,11,10,10]
        : [0,1,2,3,4,5,6,6,7,8,9,9,10,11,12,12,12,13,14];
    const levels = new Map();
    for (const member of placed) {
        const index = Number(member.groupId.split('_').pop());
        let level = tierByGroup[index - 1];
        if (level === undefined) throw Error('斗拱分层信息不完整');
        if (corner && (index === 5 || index === 13)) {
            // Keep the relative order of the superposed arms in the same tray.
            const peers = placed.filter(p => p.groupId === member.groupId)
                .sort((a, b) => a.expanded.min[1] - b.expanded.min[1]);
            level += index === 5 ? Number(member === peers.at(-1)) : peers.indexOf(member);
        }
        if (!levels.has(level)) levels.set(level, []);
        levels.get(level).push(member);
    }
    const gapY = size[1] * (corner ? .066 : .052);
    let bottom = 0;
    for (const [level, members] of [...levels].sort(([a],[b]) => a - b)) {
        const height = Math.max(...members.map(p => p.base.max[1] - p.base.min[1]));
        const row = [];
        for (const p of members) {
            // Keep the actual plan for the seven-tier set, and the authored
            // sideways separation of the four diagonal timbers in the corner set.
            const dx = corner ? p.targetOffset[0] : 0, dz = corner ? p.targetOffset[2] : 0;
            const pad = clearance * 1.001;
            const fits = (x,z) => row.every(q => p.base.min[0] + x >= q.max[0] + pad || p.base.max[0] + x <= q.min[0] - pad ||
                p.base.min[2] + z >= q.max[2] + pad || p.base.max[2] + z <= q.min[2] - pad);
            let x = dx, z = dz;
            if (!fits(x,z)) {
                // Aligned support groups occasionally share a seat. Move only
                // that support to the nearest free place on its own level.
                const xs=[dx], zs=[dz];
                for (const q of row) {
                    xs.push(q.max[0]+2*pad-p.base.min[0],q.min[0]-2*pad-p.base.max[0]);
                    zs.push(q.max[2]+2*pad-p.base.min[2],q.min[2]-2*pad-p.base.max[2]);
                }
                let cost=Infinity;
                for(const a of xs) for(const b of zs) {
                    const d=(a-dx)**2+(b-dz)**2;
                    if(d<cost && fits(a,b)){cost=d; x=a; z=b;}
                }
            }
            p.targetOffset = [x, bottom - p.base.min[1], z];
            p.expanded = {min:p.base.min.map((v,i)=>v+p.targetOffset[i]),max:p.base.max.map((v,i)=>v+p.targetOffset[i])};
            row.push(p.expanded);
        }
        bottom += height + gapY;
    }
    return {levels:levels.size, gapY};
}
