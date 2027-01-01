import type { Player } from '@minecraft/server';
import {
    DEFAULT_MAX_VEIN, HARD_MAX_VEIN,
    DEFAULT_CUBE_SIZE, CUBE_SIZE_MIN, CUBE_SIZE_MAX,
    DEFAULT_MAX_DEPTH, MAX_DEPTH_MIN, MAX_DEPTH_MAX,
} from './constants';

export interface CubeSize {
    x: number;
    y: number;
    z: number;
}

const KEY = {
    toggle: 'vmt_toggle',
    maxVein: 'vmt_max_vein',
    autoLeaves: 'vmt_auto_leaves',
    collectDrops: 'vmt_collect_drops',
    maxDepth: 'vmt_max_depth',
    durability: 'vmt_durability',
    outline: 'vmt_outline',
    sizeX: 'vmt_size_x',
    sizeY: 'vmt_size_y',
    sizeZ: 'vmt_size_z',
    whitelist: 'vmt_whitelist',
} as const;

function clampInt(value: number, min: number, max: number): number {
    if (!Number.isFinite(value)) return min;
    return Math.min(max, Math.max(min, Math.floor(value)));
}

function readBool(player: Player, key: string, fallback: boolean): boolean {
    const value = player.getDynamicProperty(key);
    return typeof value === 'boolean' ? value : fallback;
}

function readNumber(player: Player, key: string, fallback: number, min: number, max: number): number {
    const value = player.getDynamicProperty(key);
    return typeof value === 'number' ? clampInt(value, min, max) : fallback;
}

export function getToggle(player: Player): boolean {
    return readBool(player, KEY.toggle, true);
}
export function setToggle(player: Player, value: boolean): void {
    player.setDynamicProperty(KEY.toggle, value);
}

export function getMaxVein(player: Player): number {
    return readNumber(player, KEY.maxVein, DEFAULT_MAX_VEIN, 1, HARD_MAX_VEIN);
}
export function setMaxVein(player: Player, value: number): void {
    player.setDynamicProperty(KEY.maxVein, clampInt(value, 1, HARD_MAX_VEIN));
}

export function getAutoLeaves(player: Player): boolean {
    return readBool(player, KEY.autoLeaves, true);
}
export function setAutoLeaves(player: Player, value: boolean): void {
    player.setDynamicProperty(KEY.autoLeaves, value);
}

export function getCollectDrops(player: Player): boolean {
    return readBool(player, KEY.collectDrops, true);
}
export function setCollectDrops(player: Player, value: boolean): void {
    player.setDynamicProperty(KEY.collectDrops, value);
}

export function getMaxDepth(player: Player): number {
    return readNumber(player, KEY.maxDepth, DEFAULT_MAX_DEPTH, MAX_DEPTH_MIN, MAX_DEPTH_MAX);
}
export function setMaxDepth(player: Player, value: number): void {
    player.setDynamicProperty(KEY.maxDepth, clampInt(value, MAX_DEPTH_MIN, MAX_DEPTH_MAX));
}

export function getDurabilityGuard(player: Player): boolean {
    return readBool(player, KEY.durability, true);
}
export function setDurabilityGuard(player: Player, value: boolean): void {
    player.setDynamicProperty(KEY.durability, value);
}

export function getOutline(player: Player): boolean {
    return readBool(player, KEY.outline, true);
}
export function setOutline(player: Player, value: boolean): void {
    player.setDynamicProperty(KEY.outline, value);
}

export function getCubeSize(player: Player): CubeSize {
    return {
        x: readNumber(player, KEY.sizeX, DEFAULT_CUBE_SIZE, CUBE_SIZE_MIN, CUBE_SIZE_MAX),
        y: readNumber(player, KEY.sizeY, DEFAULT_CUBE_SIZE, CUBE_SIZE_MIN, CUBE_SIZE_MAX),
        z: readNumber(player, KEY.sizeZ, DEFAULT_CUBE_SIZE, CUBE_SIZE_MIN, CUBE_SIZE_MAX),
    };
}

export function setCubeSize(player: Player, size: CubeSize): void {
    player.setDynamicProperty(KEY.sizeX, clampInt(size.x, CUBE_SIZE_MIN, CUBE_SIZE_MAX));
    player.setDynamicProperty(KEY.sizeY, clampInt(size.y, CUBE_SIZE_MIN, CUBE_SIZE_MAX));
    player.setDynamicProperty(KEY.sizeZ, clampInt(size.z, CUBE_SIZE_MIN, CUBE_SIZE_MAX));
}

export const WHITELIST_KEY = KEY.whitelist;
