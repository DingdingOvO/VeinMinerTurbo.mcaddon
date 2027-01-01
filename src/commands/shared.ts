import { PlayerPermissionLevel, type Player } from '@minecraft/server';
import { TAG } from '../utils/lang';

export function bar(player: Player, text: string): void {
    try {
        player.onScreenDisplay.setActionBar(`${TAG} ${text}`);
    } catch {
        // 玩家刚退出
    }
}

export function chat(player: Player, text: string): void {
    try {
        player.sendMessage(`${TAG} ${text}`);
    } catch {
        // 玩家刚退出
    }
}

export function isOp(player: Player): boolean {
    try {
        return player.playerPermissionLevel >= PlayerPermissionLevel.Operator;
    } catch {
        return false;
    }
}

export function normalizeId(raw: string): string {
    const id = (raw ?? '').trim().toLowerCase();
    if (!id) return '';
    return id.includes(':') ? id : `minecraft:${id}`;
}

export function lookedAt(player: Player): string {
    try {
        return player.getBlockFromViewDirection({ maxDistance: 6 })?.block?.typeId ?? '';
    } catch {
        return '';
    }
}

/** 命令里填了方块 ID 就用填的，没填就用正瞄准的方块 */
export function resolveBlock(player: Player, raw: string): string {
    return normalizeId(raw) || lookedAt(player);
}
