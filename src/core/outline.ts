import { world, system, type Dimension, type Player, type Vector3 } from '@minecraft/server';
import { bfsScan, scanCube, toBlockPos, type Pos } from './scan';
import { getMineMode, isLogType } from '../config/blocks';
import { getOutline, getMaxVein, getMaxDepth, getCubeSize } from '../config/settings';
import { isLocked, isNoWide } from '../config/lists';
import { getWhitelist } from '../data/Whitelist';

const MAX_PREVIEW_BLOCKS = 32;
const MAX_PARTICLES = 400;
const INTERVAL_TICKS = 10;
const PARTICLE = 'minecraft:obsidian_glow_dust_particle';
const MAX_DISTANCE = 8;
const MAX_FACES_PER_BLOCK = 2;

interface Face {
    n: Vector3;
    corners: ReadonlyArray<readonly [number, number, number]>;
}

const FACES: readonly Face[] = [
    { n: { x: 1, y: 0, z: 0 }, corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
    { n: { x: -1, y: 0, z: 0 }, corners: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]] },
    { n: { x: 0, y: 1, z: 0 }, corners: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]] },
    { n: { x: 0, y: -1, z: 0 }, corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { n: { x: 0, y: 0, z: 1 }, corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
    { n: { x: 0, y: 0, z: -1 }, corners: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]] },
];

export function startOutlineLoop(): void {
    system.runInterval(() => {
        for (const player of world.getAllPlayers()) {
            try {
                tickPlayer(player);
            } catch {
                // 玩家切维度或退出
            }
        }
    }, INTERVAL_TICKS);
}

function tickPlayer(player: Player): void {
    if (!getOutline(player)) return;

    const hit = player.getBlockFromViewDirection({ maxDistance: MAX_DISTANCE });
    if (!hit || !hit.block) return;

    const typeId = hit.block.typeId;
    const personal = getWhitelist(player);
    const mode = getMineMode(typeId, personal, isLocked, isNoWide);
    if (mode === 'none') return;

    const dimension = hit.block.dimension;
    const origin = toBlockPos(hit.block.location);
    const maxBlocks = Math.min(getMaxVein(player), MAX_PREVIEW_BLOCKS);

    let blocks: Pos[];
    if (mode === 'cube') {
        blocks = scanCube(dimension, origin, typeId, getCubeSize(player), maxBlocks);
    } else {
        blocks = bfsScan(
            dimension, origin, typeId, maxBlocks,
            isLogType(typeId), getMaxDepth(player), 30,
        ).blocks;
    }
    if (blocks.length === 0) return;
    drawBlocks(player, dimension, blocks, typeId);
}

interface FaceCandidate {
    face: Face;
    score: number;
    center: Vector3;
}

function drawBlocks(player: Player, dimension: Dimension, blocks: Pos[], typeId: string): void {
    const eye = player.getHeadLocation();
    const drawn = new Set<string>();
    let particles = 0;

    for (const block of blocks) {
        const candidates: FaceCandidate[] = [];

        for (const face of FACES) {
            let neighborId: string | undefined;
            try {
                neighborId = dimension.getBlock({
                    x: block.x + face.n.x,
                    y: block.y + face.n.y,
                    z: block.z + face.n.z,
                })?.typeId;
            } catch {
                continue;
            }
            if (neighborId === typeId) continue;

            const center = {
                x: block.x + 0.5 + face.n.x * 0.5,
                y: block.y + 0.5 + face.n.y * 0.5,
                z: block.z + 0.5 + face.n.z * 0.5,
            };
            const dx = eye.x - center.x;
            const dy = eye.y - center.y;
            const dz = eye.z - center.z;
            const dot = dx * face.n.x + dy * face.n.y + dz * face.n.z;
            if (dot <= 0) continue;

            const len = Math.hypot(dx, dy, dz) || 1;
            candidates.push({ face, score: dot / len, center });
        }

        candidates.sort((a, b) => b.score - a.score);
        for (const candidate of candidates.slice(0, MAX_FACES_PER_BLOCK)) {
            if (!isFaceVisible(dimension, eye, candidate.center)) continue;
            for (const point of facePoints(block, candidate.face)) {
                if (particles >= MAX_PARTICLES) return;
                const out = {
                    x: point.x + candidate.face.n.x * 0.01,
                    y: point.y + candidate.face.n.y * 0.01,
                    z: point.z + candidate.face.n.z * 0.01,
                };
                const k = `${out.x.toFixed(2)},${out.y.toFixed(2)},${out.z.toFixed(2)}`;
                if (drawn.has(k)) continue;
                drawn.add(k);
                try {
                    dimension.spawnParticle(PARTICLE, out);
                    particles++;
                } catch {
                    // 粒子不可用或区块未加载
                }
            }
        }
    }
}

/** 从眼睛到面中心打一条射线，中途命中任何方块即视为被遮挡 */
function isFaceVisible(dimension: Dimension, eye: Vector3, target: Vector3): boolean {
    const dx = target.x - eye.x;
    const dy = target.y - eye.y;
    const dz = target.z - eye.z;
    const len = Math.hypot(dx, dy, dz);
    if (len < 0.6) return true;

    try {
        const hit = dimension.getBlockFromRay(eye, { x: dx / len, y: dy / len, z: dz / len }, {
            maxDistance: len - 0.2,
            includeLiquidBlocks: false,
            includePassableBlocks: false,
        });
        return !hit;
    } catch {
        return true;
    }
}

function facePoints(block: Pos, face: Face): Vector3[] {
    const [a, b, c, d] = face.corners.map(([dx, dy, dz]) => ({
        x: block.x + dx, y: block.y + dy, z: block.z + dz,
    }));
    const points: Vector3[] = [a, b, c, d];
    for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]] as const) {
        points.push(lerp(p, q, 1 / 3), lerp(p, q, 2 / 3));
    }
    return points;
}

function lerp(p: Vector3, q: Vector3, ratio: number): Vector3 {
    return {
        x: p.x + (q.x - p.x) * ratio,
        y: p.y + (q.y - p.y) * ratio,
        z: p.z + (q.z - p.z) * ratio,
    };
}
