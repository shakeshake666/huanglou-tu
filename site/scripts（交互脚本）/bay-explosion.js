// Compact physical-member explosion for the two dense bracket sets. Small
// X/Z staggers let neighbouring timbers share a height instead of stacking
// every overlapping footprint into one very tall column.
export function planCompactExplosion(input, options = {}) {
    if (!Array.isArray(input) || !input.length || new Set(input.map(p => p?.id)).size !== input.length ||
        input.some(p => !p?.id || !Array.isArray(p.min) || !Array.isArray(p.max) || p.min.length !== 3 || p.max.length !== 3 ||
            p.min.some((v, i) => !Number.isFinite(v) || !Number.isFinite(p.max[i]) || p.max[i] < v))) {
        throw new Error('紧凑爆炸布局的构件边界不完整。');
    }
    const baseMin = [0, 1, 2].map(axis => Math.min(...input.map(p => p.min[axis])));
    const baseMax = [0, 1, 2].map(axis => Math.max(...input.map(p => p.max[axis])));
    const baseSize = baseMax.map((value, axis) => value - baseMin[axis]);
    if (baseSize.some(v => v <= 0)) throw new Error('紧凑爆炸布局的模型尺寸无效。');
    const gapFraction = options.gapFraction ?? .019;
    const staggerFraction = options.staggerFraction ?? .25;
    const displacementPenalty = options.displacementPenalty ?? .1;
    if (!(gapFraction > 0 && gapFraction <= .05 && staggerFraction > 0 && staggerFraction <= .4 && Number.isFinite(displacementPenalty) && displacementPenalty >= 0)) {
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
            // Keep a vertical rhythm even for pieces that move into a free lane.
            let bottom = entry.min[1] + .45 * (entry.midpointY - entries[0].midpointY), conflicts = 0;
            for (const previous of placed) {
                // Test the entire linear sweep. A free final lane alone may cut
                // through another timber halfway out (and again on the way back).
                let enter = 0, exit = 1;
                for (const axis of [0, 2]) {
                    const delta = (axis === 0 ? dx : dz) - previous.targetOffset[axis];
                    const lo = previous.base.min[axis] - entry.max[axis];
                    const hi = previous.base.max[axis] - entry.min[axis];
                    if (delta === 0) {
                        if (lo >= 0 || hi <= 0) exit = 0;
                    } else {
                        enter = Math.max(enter, (delta > 0 ? lo : hi) / delta);
                        exit = Math.min(exit, (delta > 0 ? hi : lo) / delta);
                    }
                }
                if (enter < exit) {
                    // For a pair initially apart, the vertical gap is affine.
                    // Bound its limiting end while the footprints overlap. Do
                    // not treat the source's interlocking joints as open gaps.
                    const initialGap = entry.min[1] - previous.base.max[1];
                    const limit = initialGap >= 0 ? exit : enter;
                    if (limit > 0) bottom = Math.max(bottom, entry.min[1] + previous.targetOffset[1] - initialGap / limit);
                }
                if (axisGap(footprint, previous.expanded, 0) >= gap || axisGap(footprint, previous.expanded, 2) >= gap) continue;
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
        strategy: 'per-physical-member compact stagger with footprint-constrained layer order',
        gap, gapFraction, staggerFraction, displacementPenalty, minimumClearance,
        bandCount: band + 1, verticalTierCount: tiers.length,
        baseWidth: baseSize[0], baseHeight: baseSize[1], baseDepth: baseSize[2],
        expandedWidth: high[0] - low[0], expandedHeight: high[1] - low[1], expandedDepth: high[2] - low[2],
        maxHorizontalDisplacement: Math.max(...placed.map(p => Math.hypot(p.targetOffset[0], p.targetOffset[2]))),
        centreShift, independentPhysicalNodes: placed.length, conflictPairCount, groups: placed };
}
