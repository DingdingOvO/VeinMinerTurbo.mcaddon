import type { Player } from '@minecraft/server';
import { WHITELIST_KEY } from '../config/settings';
import { WHITELIST_LIMIT } from '../config/constants';

export type AddResult = 'added' | 'exists' | 'full';

export function getWhitelist(player: Player): string[] {
    const raw = player.getDynamicProperty(WHITELIST_KEY);
    if (typeof raw !== 'string') return [];
    try {
        const list = JSON.parse(raw) as unknown;
        return Array.isArray(list) ? list.filter((v): v is string => typeof v === 'string') : [];
    } catch {
        return [];
    }
}

function save(player: Player, list: string[]): void {
    player.setDynamicProperty(WHITELIST_KEY, JSON.stringify(list));
}

export function addToWhitelist(player: Player, blockId: string): AddResult {
    const list = getWhitelist(player);
    if (list.includes(blockId)) return 'exists';
    if (list.length >= WHITELIST_LIMIT) return 'full';
    list.push(blockId);
    save(player, list);
    return 'added';
}

export function removeFromWhitelist(player: Player, blockId: string): boolean {
    const list = getWhitelist(player);
    const index = list.indexOf(blockId);
    if (index === -1) return false;
    list.splice(index, 1);
    save(player, list);
    return true;
}

export function clearWhitelist(player: Player): void {
    save(player, []);
}
