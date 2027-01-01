import {
    system, world,
    type Dimension, type Entity, type Player, type Vector3,
} from '@minecraft/server';
import type { Pos } from './scan';
import { BREAK_BATCH_SIZE } from '../config/constants';
import { getDrops, getExperience, spawnDrops } from '../utils/drops';
import { wearHeldTool } from '../utils/item';
import { tagged } from '../utils/lang';

export interface Target extends Pos {
    id: string;
}

export interface DurabilityCut {
    kept: number;
    wanted: number;
}

interface Job {
    blocks: Target[];
    broken: number;
    origin: Vector3;
    collectDrops: boolean;
    dimension: Dimension;
    droppedItems: Entity[];
    cut?: DurabilityCut;
}

const jobs = new Map<string, Job>();

function byDistance(blocks: Target[], origin: Vector3): Target[] {
    return [...blocks].sort((a, b) =>
        Math.abs(a.x - origin.x) + Math.abs(a.y - origin.y) + Math.abs(a.z - origin.z)
        - (Math.abs(b.x - origin.x) + Math.abs(b.y - origin.y) + Math.abs(b.z - origin.z)),
    );
}

/**
 * 提交一次连锁破坏任务。同一玩家已有任务时直接替换待破坏列表，复用同一个 tick 循环。
 */
export function executeBreak(
    player: Player,
    dimension: Dimension,
    blocks: Target[],
    leaves: Target[],
    origin: Vector3,
    collectDrops: boolean,
    cut?: DurabilityCut,
): void {
    const ordered = [...byDistance(blocks, origin), ...byDistance(leaves, origin)];
    if (ordered.length === 0) return;

    const pid = player.id;
    const existing = jobs.get(pid);
    if (existing) {
        existing.blocks = ordered;
        existing.origin = origin;
        existing.collectDrops = collectDrops;
        existing.dimension = dimension;
        existing.cut = cut;
        return;
    }

    const job: Job = {
        blocks: ordered,
        broken: 0,
        origin,
        collectDrops,
        dimension,
        droppedItems: [],
        cut,
    };
    jobs.set(pid, job);
    processTick(pid);
}

function processTick(pid: string): void {
    const job = jobs.get(pid);
    if (!job) return;
    if (job.blocks.length === 0) {
        finish(pid, job);
        return;
    }

    const player = world.getAllPlayers().find((p) => p.id === pid);
    if (!player) {
        jobs.delete(pid);
        return;
    }

    const batch = job.blocks.splice(0, BREAK_BATCH_SIZE);
    for (const target of batch) {
        try {
            const block = job.dimension.getBlock(target);
            if (!block || block.typeId !== target.id) continue;

            const drops = getDrops(target.id, player);
            const exp = getExperience(target.id);

            block.setType('minecraft:air');
            const entities = spawnDrops(job.dimension, target, drops);
            if (job.collectDrops) job.droppedItems.push(...entities);
            if (exp > 0) player.addExperience(exp);
            job.broken++;
        } catch (error) {
            console.warn(`[VMT] break failed at ${target.x},${target.y},${target.z}: ${error}`);
        }
    }

    if (job.blocks.length > 0) {
        system.runTimeout(() => processTick(pid), 1);
    } else {
        finish(pid, job);
    }
}

function finish(pid: string, job: Job): void {
    if (jobs.get(pid) === job) jobs.delete(pid);
    if (job.broken <= 0) return;

    try {
        const player = world.getAllPlayers().find((p) => p.id === pid);
        if (!player) return;

        wearHeldTool(player, job.broken);

        const text = job.cut
            ? tagged('tip.durability_cut', player, job.cut.kept, job.cut.wanted)
            : tagged('tip.broken', player, job.broken);
        try {
            player.onScreenDisplay.setActionBar(text);
        } catch {
            // 玩家可能刚好退出
        }

        if (job.collectDrops && job.droppedItems.length > 0) {
            collectDropsTo(job.origin, job.droppedItems);
        }
    } catch (error) {
        console.warn(`[VMT] finish failed: ${error}`);
    }
}

function collectDropsTo(target: Vector3, items: Entity[]): void {
    system.run(() => {
        const at = { x: target.x + 0.5, y: target.y + 0.5, z: target.z + 0.5 };
        for (const item of items) {
            try {
                if (item.isValid) item.teleport(at, { keepVelocity: false });
            } catch {
                // 掉落物已被捡起或卸载
            }
        }
    });
}

