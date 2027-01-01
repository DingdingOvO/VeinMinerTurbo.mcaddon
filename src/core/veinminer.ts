import {
    world, system, GameMode,
    type Dimension, type Player, type PlayerBreakBlockBeforeEvent,
} from '@minecraft/server';
import { bfsScan, scanCube, scanLeaves, toBlockPos, type Pos } from './scan';
import { executeBreak, type DurabilityCut, type Target } from './breakQueue';
import { getLeafIdSet, getMineMode, isLogType } from '../config/blocks';
import {
    getAutoLeaves, getCollectDrops, getCubeSize, getDurabilityGuard,
    getMaxDepth, getMaxVein, getToggle,
} from '../config/settings';
import { isLocked, isNoWide, isPlayerBanned } from '../config/lists';
import { BLOCKS_PER_WEAR } from '../config/constants';
import { getWhitelist } from '../data/Whitelist';
import { getHeldDurability } from '../utils/item';
import { TAG, t } from '../utils/lang';

const bannedNoticeAt = new Map<string, number>();

export function registerVeinMiner(): void {
    world.beforeEvents.playerBreakBlock.subscribe(onBreak);
}

/**
 * beforeEvents.playerBreakBlock 处于 restricted execution：
 * 这里只读取当时必须拿的值（潜行状态、方块类型、坐标），扫描和破坏推迟到下一 tick。
 */
function onBreak(event: PlayerBreakBlockBeforeEvent): void {
    try {
        const player = event.player;
        if (!player.isSneaking) return;

        const block = event.block;
        const typeId = block.typeId;
        const dimension = block.dimension;
        const start = toBlockPos(block.location);

        system.run(() => handleBreak(player, dimension, start, typeId));
    } catch (error) {
        console.warn(`[VMT] break event failed: ${error}`);
    }
}

function handleBreak(player: Player, dimension: Dimension, start: Pos, typeId: string): void {
    try {
        if (!player.isValid) return;

        if (isPlayerBanned(player)) {
            noticeBanned(player);
            return;
        }

        try {
            if (player.getGameMode() === GameMode.Creative) return;
        } catch {
            // 读取失败按生存模式处理
        }

        if (!getToggle(player)) return;

        const personal = getWhitelist(player);
        const mode = getMineMode(typeId, personal, isLocked, isNoWide);
        if (mode === 'none') return;

        const maxVein = getMaxVein(player);
        let blocks: Pos[];
        if (mode === 'vein') {
            blocks = bfsScan(
                dimension, start, typeId, maxVein,
                isLogType(typeId), getMaxDepth(player),
            ).blocks;
        } else {
            blocks = scanCube(dimension, start, typeId, getCubeSize(player), maxVein);
        }

        // 起点由玩家自己破坏，只连锁剩余方块
        let extras: Target[] = blocks.slice(1).map((p) => ({ ...p, id: typeId }));

        let cut: DurabilityCut | undefined;
        if (extras.length > 0 && getDurabilityGuard(player)) {
            const wanted = extras.length;
            const capacity = durabilityCapacity(player);
            if (capacity !== undefined) {
                extras = extras.slice(0, capacity);
                if (extras.length === 0) {
                    actionBar(player, t('tip.tool_low', player));
                    return;
                }
                if (extras.length < wanted) cut = { kept: extras.length, wanted };
            }
        }

        let leafTargets: Target[] = [];
        if (mode === 'vein' && isLogType(typeId) && getAutoLeaves(player) && extras.length > 0) {
            leafTargets = scanLeaves(dimension, [start, ...extras], getLeafIdSet());
        }

        if (extras.length === 0 && leafTargets.length === 0) return;

        executeBreak(player, dimension, extras, leafTargets, start, getCollectDrops(player), cut);
    } catch (error) {
        console.warn(`[VMT] handleBreak failed: ${error}`);
    }
}

/** 按剩余耐久能支撑的连锁块数；无耐久条的工具返回 undefined（不限制） */
function durabilityCapacity(player: Player): number | undefined {
    const durability = getHeldDurability(player);
    if (!durability || durability.unbreakable) return undefined;
    const remain = durability.maxDurability - durability.damage;
    return Math.max(0, remain - 1) * BLOCKS_PER_WEAR;
}

function noticeBanned(player: Player): void {
    const now = system.currentTick;
    const last = bannedNoticeAt.get(player.id) ?? -99999;
    if (now - last < 100) return;
    bannedNoticeAt.set(player.id, now);
    actionBar(player, `§c${t('tip.banned', player)}`);
}

function actionBar(player: Player, text: string): void {
    try {
        player.onScreenDisplay.setActionBar(`${TAG} ${text}`);
    } catch {
        // 玩家刚退出
    }
}
