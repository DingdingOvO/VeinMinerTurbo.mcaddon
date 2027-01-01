import { ItemStack, type Dimension, type Entity, type Player, type Vector3 } from '@minecraft/server';
import { getHeldEnchantLevel } from './item';

export interface Drop {
    itemId: string;
    count: number;
}

type FortuneKind = 'none' | 'multiply' | 'bonus';

interface OreRule {
    itemId: string;
    min: number;
    max: number;
    fortune: FortuneKind;
    xpMin: number;
    xpMax: number;
}

const ore = (itemId: string, min: number, max: number, fortune: FortuneKind, xpMin = 0, xpMax = 0): OreRule => ({
    itemId, min, max, fortune, xpMin, xpMax,
});

const ORE_RULES: Record<string, OreRule> = {
    'minecraft:coal_ore': ore('minecraft:coal', 1, 1, 'multiply', 0, 2),
    'minecraft:deepslate_coal_ore': ore('minecraft:coal', 1, 1, 'multiply', 0, 2),
    'minecraft:iron_ore': ore('minecraft:raw_iron', 1, 1, 'none'),
    'minecraft:deepslate_iron_ore': ore('minecraft:raw_iron', 1, 1, 'none'),
    'minecraft:copper_ore': ore('minecraft:raw_copper', 1, 1, 'none'),
    'minecraft:deepslate_copper_ore': ore('minecraft:raw_copper', 1, 1, 'none'),
    'minecraft:gold_ore': ore('minecraft:raw_gold', 1, 1, 'none'),
    'minecraft:deepslate_gold_ore': ore('minecraft:raw_gold', 1, 1, 'none'),
    'minecraft:redstone_ore': ore('minecraft:redstone', 4, 5, 'bonus', 1, 5),
    'minecraft:deepslate_redstone_ore': ore('minecraft:redstone', 4, 5, 'bonus', 1, 5),
    'minecraft:emerald_ore': ore('minecraft:emerald', 1, 1, 'multiply', 3, 7),
    'minecraft:deepslate_emerald_ore': ore('minecraft:emerald', 1, 1, 'multiply', 3, 7),
    'minecraft:lapis_ore': ore('minecraft:lapis_lazuli', 4, 9, 'bonus', 2, 5),
    'minecraft:deepslate_lapis_ore': ore('minecraft:lapis_lazuli', 4, 9, 'bonus', 2, 5),
    'minecraft:diamond_ore': ore('minecraft:diamond', 1, 1, 'multiply', 3, 7),
    'minecraft:deepslate_diamond_ore': ore('minecraft:diamond', 1, 1, 'multiply', 3, 7),
    'minecraft:nether_gold_ore': ore('minecraft:gold_nugget', 2, 4, 'bonus', 0, 1),
    'minecraft:quartz_ore': ore('minecraft:quartz', 1, 1, 'bonus', 2, 5),
    'minecraft:ancient_debris': ore('minecraft:netherite_scrap', 1, 1, 'none'),
};

/** 非矿石方块破坏后变成别的物品（例如石头掉圆石） */
const SELF_TRANSFORM: Record<string, string> = {
    'minecraft:stone': 'minecraft:cobblestone',
    'minecraft:deepslate': 'minecraft:cobbled_deepslate',
    'minecraft:grass_block': 'minecraft:dirt',
    'minecraft:mycelium': 'minecraft:dirt',
    'minecraft:podzol': 'minecraft:dirt',
    'minecraft:farmland': 'minecraft:dirt',
    'minecraft:dirt_path': 'minecraft:dirt',
};

const LEAF_SAPLING: Record<string, string> = {
    'minecraft:oak_leaves': 'minecraft:oak_sapling',
    'minecraft:spruce_leaves': 'minecraft:spruce_sapling',
    'minecraft:birch_leaves': 'minecraft:birch_sapling',
    'minecraft:jungle_leaves': 'minecraft:jungle_sapling',
    'minecraft:acacia_leaves': 'minecraft:acacia_sapling',
    'minecraft:dark_oak_leaves': 'minecraft:dark_oak_sapling',
    'minecraft:mangrove_leaves': 'minecraft:mangrove_propagule',
    'minecraft:cherry_leaves': 'minecraft:cherry_sapling',
    'minecraft:pale_oak_leaves': 'minecraft:pale_oak_sapling',
    'minecraft:azalea_leaves': 'minecraft:azalea',
    'minecraft:azalea_leaves_flowered': 'minecraft:flowering_azalea',
};

function randInt(min: number, max: number): number {
    return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * 计算连锁破坏的掉落物。
 * 矿石按内置表近似原版（精准采集、时运）；树叶按树苗概率；其余方块默认掉落自身。
 */
export function getDrops(blockId: string, player: Player): Drop[] {
    const silkTouch = getHeldEnchantLevel(player, 'silk_touch') > 0;
    const fortune = getHeldEnchantLevel(player, 'fortune');

    const sapling = LEAF_SAPLING[blockId];
    if (sapling) {
        if (silkTouch) return [{ itemId: blockId, count: 1 }];
        const drops: Drop[] = [];
        if (Math.random() < 0.05) drops.push({ itemId: sapling, count: 1 });
        if (blockId === 'minecraft:oak_leaves' || blockId === 'minecraft:dark_oak_leaves') {
            if (Math.random() < 0.005) drops.push({ itemId: 'minecraft:apple', count: 1 });
        }
        return drops;
    }

    const rule = ORE_RULES[blockId];
    if (!rule) return [{ itemId: SELF_TRANSFORM[blockId] ?? blockId, count: 1 }];
    if (silkTouch) return [{ itemId: blockId, count: 1 }];

    let count = randInt(rule.min, rule.max);
    if (fortune > 0) {
        if (rule.fortune === 'multiply') count *= 1 + randInt(0, fortune);
        else if (rule.fortune === 'bonus') count += randInt(0, fortune);
    }
    return [{ itemId: rule.itemId, count }];
}

/** 矿石经验值（直接加到玩家身上，不生成经验球） */
export function getExperience(blockId: string): number {
    const rule = ORE_RULES[blockId];
    if (!rule || rule.xpMax <= 0) return 0;
    return randInt(rule.xpMin, rule.xpMax);
}

export function spawnDrops(dimension: Dimension, pos: Vector3, drops: Drop[]): Entity[] {
    const entities: Entity[] = [];
    const at = { x: pos.x + 0.5, y: pos.y + 0.5, z: pos.z + 0.5 };
    for (const drop of drops) {
        if (drop.count <= 0) continue;
        try {
            entities.push(dimension.spawnItem(new ItemStack(drop.itemId, drop.count), at));
        } catch {
            // 无效物品 ID 等直接跳过
        }
    }
    return entities;
}
