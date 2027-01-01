import {
    EntityComponentTypes, EquipmentSlot, ItemComponentTypes,
    type ItemStack, type Player,
} from '@minecraft/server';
import { BLOCKS_PER_WEAR } from '../config/constants';

export interface HeldDurability {
    damage: number;
    maxDurability: number;
    unbreakable: boolean;
}

export function getHeldItem(player: Player): ItemStack | undefined {
    try {
        return player.getComponent(EntityComponentTypes.Equippable)?.getEquipment(EquipmentSlot.Mainhand);
    } catch {
        return undefined;
    }
}

export function getHeldDurability(player: Player): HeldDurability | undefined {
    const item = getHeldItem(player);
    if (!item) return undefined;
    try {
        const durability = item.getComponent(ItemComponentTypes.Durability);
        if (!durability) return undefined;
        return {
            damage: durability.damage,
            maxDurability: durability.maxDurability,
            unbreakable: durability.unbreakable,
        };
    } catch {
        return undefined;
    }
}

export function getEnchantLevel(item: ItemStack, enchantId: string): number {
    try {
        const enchantable = item.getComponent(ItemComponentTypes.Enchantable);
        return enchantable?.getEnchantment(enchantId)?.level ?? 0;
    } catch {
        return 0;
    }
}

export function getHeldEnchantLevel(player: Player, enchantId: string): number {
    const item = getHeldItem(player);
    return item ? getEnchantLevel(item, enchantId) : 0;
}

/**
 * 按连锁块数扣主手工具耐久。
 * 每 BLOCKS_PER_WEAR 块扣 1 点，最多扣到 maxDurability - 1，避免把工具连锁到碎。
 */
export function wearHeldTool(player: Player, brokenCount: number): void {
    const wear = Math.floor(brokenCount / BLOCKS_PER_WEAR);
    if (wear <= 0) return;
    try {
        const equippable = player.getComponent(EntityComponentTypes.Equippable);
        if (!equippable) return;
        const item = equippable.getEquipment(EquipmentSlot.Mainhand);
        if (!item) return;

        const durability = item.getComponent(ItemComponentTypes.Durability);
        if (!durability || durability.unbreakable) return;

        const cap = durability.maxDurability - 1;
        if (durability.damage >= cap) return;
        durability.damage = Math.min(durability.damage + wear, cap);
        equippable.setEquipment(EquipmentSlot.Mainhand, item);
    } catch (error) {
        console.warn(`[VMT] wear tool failed: ${error}`);
    }
}
