import { system, type Player } from '@minecraft/server';
import { ActionFormData, CustomForm, ObservableBoolean, ObservableNumber } from '@minecraft/server-ui';
import {
    CUBE_SIZE_MAX, CUBE_SIZE_MIN, HARD_MAX_VEIN, MAX_DEPTH_MAX, MAX_DEPTH_MIN,
} from '../config/constants';
import {
    getAutoLeaves, getCollectDrops, getCubeSize, getDurabilityGuard,
    getMaxDepth, getMaxVein, getOutline, getToggle,
    setAutoLeaves, setCollectDrops, setCubeSize, setDurabilityGuard,
    setMaxDepth, setMaxVein, setOutline, setToggle,
} from '../config/settings';
import { clearWhitelist, getWhitelist, removeFromWhitelist } from '../data/Whitelist';
import { blockName } from '../data/BlockNames';
import { blockIcon } from '../data/BlockIcons';
import { t, tagged, tf, type TextKey } from '../utils/lang';

const ICON = {
    pickaxe: 'textures/ui/icon_iron_pickaxe',
    settings: 'textures/ui/gear',
    whitelist: 'textures/ui/icon_book_writable',
    trash: 'textures/ui/icon_trash',
    back: 'textures/ui/check',
} as const;

function safeMessage(player: Player, text: string): void {
    try {
        player.sendMessage(text);
    } catch {
        // 玩家刚退出
    }
}

/** 关掉当前表单后延迟几 tick 再开下一个，避免 UserBusy */
function reopen(player: Player, next: (p: Player) => Promise<void>): void {
    system.runTimeout(() => {
        void next(player).catch((error) => console.warn(`[VMT] menu failed: ${error}`));
    }, 4);
}

export async function showMenu(player: Player): Promise<void> {
    const enabled = getToggle(player);
    const size = getCubeSize(player);
    const whitelistCount = getWhitelist(player).length;
    const onText = enabled ? `§a${t('word.on', player)}` : `§c${t('word.off', player)}`;

    const form = new ActionFormData()
        .title(t('menu.title', player))
        .body(tf('menu.body', player, onText, `${size.x}×${size.y}×${size.z}`, whitelistCount));

    form.button(`${enabled ? '§a' : '§c'}${t('menu.toggle', player)}  §7${onText}`, ICON.pickaxe);
    form.button(`§f${t('menu.settings', player)}\n§8${t('menu.settings_hint', player)}`, ICON.settings);
    form.button(`§f${t('menu.whitelist', player)} §7(${whitelistCount})\n§8${t('menu.whitelist_hint', player)}`, ICON.whitelist);
    form.button(`§8${t('menu.close', player)}`, ICON.back);

    const response = await form.show(player);
    if (response.canceled || response.selection === undefined) return;

    switch (response.selection) {
        case 0: {
            const next = !getToggle(player);
            setToggle(player, next);
            safeMessage(player, tagged(next ? 'tip.on' : 'tip.off', player));
            reopen(player, showMenu);
            return;
        }
        case 1: {
            await showSettings(player);
            if (player.isValid) reopen(player, showMenu);
            return;
        }
        case 2:
            reopen(player, showWhitelist);
            return;
        default:
            return;
    }
}

async function showSettings(player: Player): Promise<void> {
    const size = getCubeSize(player);
    const observable = { clientWritable: true } as const;

    const oSizeX = new ObservableNumber(size.x, observable);
    const oSizeY = new ObservableNumber(size.y, observable);
    const oSizeZ = new ObservableNumber(size.z, observable);
    const oMaxVein = new ObservableNumber(getMaxVein(player), observable);
    const oMaxDepth = new ObservableNumber(getMaxDepth(player), observable);
    const oDurability = new ObservableBoolean(getDurabilityGuard(player), observable);
    const oCollect = new ObservableBoolean(getCollectDrops(player), observable);
    const oLeaves = new ObservableBoolean(getAutoLeaves(player), observable);
    const oOutline = new ObservableBoolean(getOutline(player), observable);

    const desc = (key: TextKey): string => t(key, player);
    const slider = (
        form: CustomForm, key: TextKey, value: ObservableNumber,
        min: number, max: number, description: TextKey,
    ): CustomForm => form.slider(
        t(key, player), value, min, max,
        { step: 1, description: desc(description) },
    );
    const toggle = (
        form: CustomForm, key: TextKey, value: ObservableBoolean, description: TextKey,
    ): CustomForm => form.toggle(
        t(key, player), value, { description: desc(description) },
    );

    const form = new CustomForm(player, t('settings.title', player));
    form.header(t('settings.section.range', player))
        .label(t('settings.desc.range', player));
    slider(form, 'settings.size_x', oSizeX, CUBE_SIZE_MIN, CUBE_SIZE_MAX, 'settings.desc.size_x');
    slider(form, 'settings.size_y', oSizeY, CUBE_SIZE_MIN, CUBE_SIZE_MAX, 'settings.desc.size_y');
    slider(form, 'settings.size_z', oSizeZ, CUBE_SIZE_MIN, CUBE_SIZE_MAX, 'settings.desc.size_z');

    form.divider()
        .header(t('settings.section.limit', player));
    slider(form, 'settings.max_vein', oMaxVein, 1, HARD_MAX_VEIN, 'settings.desc.max_vein');
    slider(form, 'settings.max_depth', oMaxDepth, MAX_DEPTH_MIN, MAX_DEPTH_MAX, 'settings.desc.max_depth');
    toggle(form, 'settings.durability', oDurability, 'settings.desc.durability');

    form.divider()
        .header(t('settings.section.behavior', player));
    toggle(form, 'settings.collect_drops', oCollect, 'settings.desc.collect_drops');
    toggle(form, 'settings.auto_leaves', oLeaves, 'settings.desc.auto_leaves');

    form.divider()
        .header(t('settings.section.display', player));
    toggle(form, 'settings.outline', oOutline, 'settings.desc.outline');

    form.spacer().closeButton();

    try {
        await form.show();
    } catch (error) {
        console.warn(`[VMT] settings form failed: ${error}`);
        return;
    }
    if (!player.isValid) return;

    setCubeSize(player, { x: oSizeX.getData(), y: oSizeY.getData(), z: oSizeZ.getData() });
    setMaxVein(player, oMaxVein.getData());
    setMaxDepth(player, oMaxDepth.getData());
    setDurabilityGuard(player, oDurability.getData());
    setCollectDrops(player, oCollect.getData());
    setAutoLeaves(player, oLeaves.getData());
    setOutline(player, oOutline.getData());
    safeMessage(player, tagged('settings.saved', player));
}

async function showWhitelist(player: Player): Promise<void> {
    const list = getWhitelist(player);

    if (list.length === 0) {
        const empty = new ActionFormData()
            .title(t('whitelist.title', player))
            .body(t('whitelist.empty', player))
            .button(`§8${t('btn.back', player)}`, ICON.back);
        const response = await empty.show(player);
        if (!response.canceled) reopen(player, showMenu);
        return;
    }

    const form = new ActionFormData()
        .title(t('whitelist.title', player))
        .body(tf('whitelist.count', player, list.length));

    for (const id of list) {
        const label = `§f${blockName(id, player)}   §c✕`;
        const icon = blockIcon(id);
        if (icon) form.button(label, icon);
        else form.button(label);
    }
    form.button(`§c${t('btn.clear', player)}`, ICON.trash);
    form.button(`§8${t('btn.back', player)}`, ICON.back);

    const response = await form.show(player);
    if (response.canceled || response.selection === undefined) return;

    const selection = response.selection;
    if (selection < list.length) {
        const id = list[selection];
        removeFromWhitelist(player, id);
        safeMessage(player, tagged('whitelist.removed', player, blockName(id, player)));
        reopen(player, showWhitelist);
        return;
    }
    if (selection === list.length) {
        clearWhitelist(player);
        safeMessage(player, tagged('whitelist.cleared', player));
        reopen(player, showWhitelist);
        return;
    }
    reopen(player, showMenu);
}
