const ORE_IDS: readonly string[] = [
    'minecraft:coal_ore',
    'minecraft:deepslate_coal_ore',
    'minecraft:iron_ore',
    'minecraft:deepslate_iron_ore',
    'minecraft:copper_ore',
    'minecraft:deepslate_copper_ore',
    'minecraft:gold_ore',
    'minecraft:deepslate_gold_ore',
    'minecraft:redstone_ore',
    'minecraft:deepslate_redstone_ore',
    'minecraft:emerald_ore',
    'minecraft:deepslate_emerald_ore',
    'minecraft:lapis_ore',
    'minecraft:deepslate_lapis_ore',
    'minecraft:diamond_ore',
    'minecraft:deepslate_diamond_ore',
    'minecraft:nether_gold_ore',
    'minecraft:quartz_ore',
    'minecraft:ancient_debris',
];

const LOG_IDS: readonly string[] = [
    'minecraft:oak_log',
    'minecraft:spruce_log',
    'minecraft:birch_log',
    'minecraft:jungle_log',
    'minecraft:acacia_log',
    'minecraft:dark_oak_log',
    'minecraft:mangrove_log',
    'minecraft:cherry_log',
    'minecraft:pale_oak_log',
    'minecraft:crimson_stem',
    'minecraft:warped_stem',
];

const LEAF_IDS: readonly string[] = [
    'minecraft:oak_leaves',
    'minecraft:spruce_leaves',
    'minecraft:birch_leaves',
    'minecraft:jungle_leaves',
    'minecraft:acacia_leaves',
    'minecraft:dark_oak_leaves',
    'minecraft:mangrove_leaves',
    'minecraft:cherry_leaves',
    'minecraft:azalea_leaves',
    'minecraft:azalea_leaves_flowered',
    'minecraft:pale_oak_leaves',
];

/** 任何情况下都不连锁的方块（基岩、命令块、屏障等） */
export const FORBIDDEN_IDS: readonly string[] = [
    'minecraft:bedrock',
    'minecraft:barrier',
    'minecraft:command_block',
    'minecraft:repeating_command_block',
    'minecraft:chain_command_block',
    'minecraft:structure_void',
    'minecraft:structure_block',
    'minecraft:end_portal_frame',
    'minecraft:end_portal',
    'minecraft:nether_portal',
    'minecraft:reinforced_deepslate',
    'minecraft:light_block',
    'minecraft:jigsaw',
    'minecraft:deny',
    'minecraft:allow',
    'minecraft:border_block',
];

const LOG_SET = new Set(LOG_IDS);
const LEAF_SET = new Set(LEAF_IDS);
const BUILTIN_SET = new Set([...ORE_IDS, ...LOG_IDS]);
const FORBIDDEN_SET = new Set(FORBIDDEN_IDS);

export type MineMode = 'vein' | 'cube' | 'none';

export function isLogType(blockId: string): boolean {
    return LOG_SET.has(blockId);
}

export function getLeafIdSet(): ReadonlySet<string> {
    return LEAF_SET;
}

export function isBuiltinForbidden(blockId: string): boolean {
    return FORBIDDEN_SET.has(blockId);
}

export function isBuiltinMineable(blockId: string): boolean {
    return BUILTIN_SET.has(blockId);
}

/**
 * 判定连锁方式。
 * 优先级：锁定 > 管理员禁大范围 > 内置矿石/原木 > 个人白名单 > 不连锁。
 */
export function getMineMode(
    blockId: string,
    personal: readonly string[],
    isLocked: (id: string) => boolean,
    isNoWide: (id: string) => boolean,
): MineMode {
    if (FORBIDDEN_SET.has(blockId) || isLocked(blockId)) return 'none';
    const own = personal.includes(blockId);
    if (isNoWide(blockId)) return own ? 'cube' : 'none';
    if (BUILTIN_SET.has(blockId)) return 'vein';
    return own ? 'cube' : 'none';
}
