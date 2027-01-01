import type { Dimension, Vector3 } from '@minecraft/server';
import { SCAN_TIMEOUT_MS, MAX_BFS_ITERATIONS, LEAF_SCAN_RADIUS, LEAF_MAX_COUNT, LEAF_SCAN_MAX_READS } from '../config/constants';
import type { CubeSize } from '../config/settings';

export interface Pos {
    x: number;
    y: number;
    z: number;
}

export interface ScanResult {
    blocks: Pos[];
    timedOut: boolean;
}

export interface LeafPos extends Pos {
    id: string;
}

interface Node extends Pos {
    depth: number;
}

const DIR_6: readonly Vector3[] = [
    { x: 1, y: 0, z: 0 }, { x: -1, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 }, { x: 0, y: -1, z: 0 },
    { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: -1 },
];

const DIR_26: readonly Vector3[] = (() => {
    const out: Vector3[] = [];
    for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
                if (x || y || z) out.push({ x, y, z });
            }
        }
    }
    return out;
})();

function key(x: number, y: number, z: number): string {
    return `${x},${y},${z}`;
}

/**
 * 从起点 BFS 扫描连通的同 typeId 方块。
 * 起点始终在结果第一个；起点方块此时已经被玩家破坏，不做类型校验。
 */
export function bfsScan(
    dimension: Dimension,
    start: Vector3,
    targetId: string,
    maxBlocks: number,
    use26Dir: boolean,
    maxDepth: number,
    timeoutMs: number = SCAN_TIMEOUT_MS,
): ScanResult {
    const sx = Math.floor(start.x);
    const sy = Math.floor(start.y);
    const sz = Math.floor(start.z);
    const dirs = use26Dir ? DIR_26 : DIR_6;

    const blocks: Pos[] = [{ x: sx, y: sy, z: sz }];
    const visited = new Set<string>([key(sx, sy, sz)]);
    const queue: Node[] = [{ x: sx, y: sy, z: sz, depth: 0 }];
    const startedAt = Date.now();
    let head = 0;
    let iterations = 0;

    while (head < queue.length) {
        if (blocks.length >= maxBlocks) break;
        if (++iterations > MAX_BFS_ITERATIONS) break;
        if ((iterations & 0xff) === 0 && Date.now() - startedAt > timeoutMs) {
            return { blocks, timedOut: true };
        }

        const cur = queue[head++];
        if (cur.depth >= maxDepth) continue;

        for (const d of dirs) {
            const nx = cur.x + d.x;
            const ny = cur.y + d.y;
            const nz = cur.z + d.z;
            const k = key(nx, ny, nz);
            if (visited.has(k)) continue;
            visited.add(k);

            try {
                const block = dimension.getBlock({ x: nx, y: ny, z: nz });
                if (!block || block.typeId !== targetId) continue;
            } catch {
                continue;
            }

            blocks.push({ x: nx, y: ny, z: nz });
            queue.push({ x: nx, y: ny, z: nz, depth: cur.depth + 1 });
            if (blocks.length >= maxBlocks) break;
        }
    }

    return { blocks, timedOut: false };
}

/**
 * 以 origin 为中心扫一个长方体，只收与起点同 typeId 的方块。
 * 结果第一个固定是起点。
 */
export function scanCube(
    dimension: Dimension,
    origin: Vector3,
    targetId: string,
    size: CubeSize,
    maxBlocks: number,
): Pos[] {
    const ox = Math.floor(origin.x);
    const oy = Math.floor(origin.y);
    const oz = Math.floor(origin.z);
    const lowX = -Math.floor((size.x - 1) / 2);
    const lowY = -Math.floor((size.y - 1) / 2);
    const lowZ = -Math.floor((size.z - 1) / 2);

    const out: Pos[] = [{ x: ox, y: oy, z: oz }];
    if (maxBlocks <= 1) return out;

    const candidates: Array<Pos & { distance: number }> = [];

    for (let dx = lowX; dx < lowX + size.x; dx++) {
        for (let dy = lowY; dy < lowY + size.y; dy++) {
            for (let dz = lowZ; dz < lowZ + size.z; dz++) {
                if (dx === 0 && dy === 0 && dz === 0) continue;
                const x = ox + dx;
                const y = oy + dy;
                const z = oz + dz;
                try {
                    const block = dimension.getBlock({ x, y, z });
                    if (!block || block.typeId !== targetId) continue;
                } catch {
                    continue;
                }
                candidates.push({ x, y, z, distance: Math.abs(dx) + Math.abs(dy) + Math.abs(dz) });
            }
        }
    }

    candidates.sort((a, b) => a.distance - b.distance);
    for (const c of candidates) {
        if (out.length >= maxBlocks) break;
        out.push({ x: c.x, y: c.y, z: c.z });
    }
    return out;
}

/**
 * 在原木包围盒外扩 radius 的区域内收集树叶。
 * 用统一包围盒扫描，避免对每根原木重复读区块。
 */
export function scanLeaves(
    dimension: Dimension,
    logs: Pos[],
    leaves: ReadonlySet<string>,
    radius: number = LEAF_SCAN_RADIUS,
    maxCount: number = LEAF_MAX_COUNT,
): LeafPos[] {
    if (logs.length === 0) return [];

    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (const p of logs) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.z < minZ) minZ = p.z;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
        if (p.z > maxZ) maxZ = p.z;
    }

    const logKeys = new Set(logs.map((p) => key(p.x, p.y, p.z)));
    const result: LeafPos[] = [];
    let reads = 0;

    for (let x = minX - radius; x <= maxX + radius; x++) {
        for (let y = minY - radius; y <= maxY + radius; y++) {
            for (let z = minZ - radius; z <= maxZ + radius; z++) {
                if (result.length >= maxCount || ++reads > LEAF_SCAN_MAX_READS) return result;
                if (logKeys.has(key(x, y, z))) continue;
                try {
                    const block = dimension.getBlock({ x, y, z });
                    if (block && leaves.has(block.typeId)) result.push({ x, y, z, id: block.typeId });
                } catch {
                    // 超出世界边界等情况直接跳过
                }
            }
        }
    }

    return result;
}

export function toBlockPos(v: Vector3): Pos {
    return { x: Math.floor(v.x), y: Math.floor(v.y), z: Math.floor(v.z) };
}
