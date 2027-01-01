import { world, type Player } from '@minecraft/server';
import { isBuiltinForbidden } from './blocks';

const KEY = {
    noWide: 'vmt_nowide',
    locked: 'vmt_lock',
    banned: 'vmt_player_ban',
} as const;

function loadSet(key: string): Set<string> {
    try {
        const raw = world.getDynamicProperty(key);
        if (typeof raw === 'string') {
            const list = JSON.parse(raw) as unknown;
            if (Array.isArray(list)) {
                return new Set(list.map((v) => String(v).toLowerCase()));
            }
        }
    } catch {
        // 数据损坏时按空表处理
    }
    return new Set();
}

function saveSet(key: string, set: Set<string>): void {
    world.setDynamicProperty(key, JSON.stringify([...set]));
}

const cache: { noWide?: Set<string>; locked?: Set<string>; banned?: Set<string> } = {};

function noWideSet(): Set<string> {
    return (cache.noWide ??= loadSet(KEY.noWide));
}
function lockedSet(): Set<string> {
    return (cache.locked ??= loadSet(KEY.locked));
}
function bannedSet(): Set<string> {
    return (cache.banned ??= loadSet(KEY.banned));
}

// ── 禁大范围：默认不连锁，个人白名单后只允许立方体模式 ──

export function isNoWide(blockId: string): boolean {
    return noWideSet().has(blockId);
}

export function addNoWide(blockId: string): boolean {
    if (isBuiltinForbidden(blockId) || isLocked(blockId)) return false;
    const set = noWideSet();
    if (set.has(blockId)) return false;
    set.add(blockId);
    saveSet(KEY.noWide, set);
    return true;
}

export function removeNoWide(blockId: string): boolean {
    const set = noWideSet();
    if (!set.delete(blockId)) return false;
    saveSet(KEY.noWide, set);
    return true;
}

export function listNoWide(): string[] {
    return [...noWideSet()];
}

// ── 锁定：任何情况都不连锁；内置锁定不可删 ──

export function isLocked(blockId: string): boolean {
    return lockedSet().has(blockId);
}

export function addLock(blockId: string): boolean {
    if (isBuiltinForbidden(blockId)) return false;
    const set = lockedSet();
    if (!set.add(blockId)) return false;
    saveSet(KEY.locked, set);

    const soft = noWideSet();
    if (soft.delete(blockId)) saveSet(KEY.noWide, soft);
    return true;
}

export function removeLock(blockId: string): boolean {
    const set = lockedSet();
    if (!set.delete(blockId)) return false;
    saveSet(KEY.locked, set);
    return true;
}

export function listLocked(): string[] {
    return [...lockedSet()];
}

// ── 玩家黑名单：按玩家名（小写）匹配 ──

export function isPlayerBanned(player: Player): boolean {
    try {
        return bannedSet().has(player.name.toLowerCase());
    } catch {
        return false;
    }
}

export function addBannedPlayer(name: string): boolean {
    const key = name.trim().toLowerCase();
    if (!key) return false;
    const set = bannedSet();
    if (!set.add(key)) return false;
    saveSet(KEY.banned, set);
    return true;
}

export function removeBannedPlayer(name: string): boolean {
    const key = name.trim().toLowerCase();
    const set = bannedSet();
    if (!set.delete(key)) return false;
    saveSet(KEY.banned, set);
    return true;
}

export function listBannedPlayers(): string[] {
    return [...bannedSet()];
}
