import type { Player } from '@minecraft/server';
import {
    addToWhitelist, clearWhitelist, getWhitelist, removeFromWhitelist,
} from '../data/Whitelist';
import { isLocked, isNoWide } from '../config/lists';
import { isBuiltinForbidden } from '../config/blocks';
import { WHITELIST_LIMIT } from '../config/constants';
import { blockName } from '../data/BlockNames';
import { isZhLocale, t, tf } from '../utils/lang';
import { bar, chat, resolveBlock } from './shared';

export function runWhitelist(player: Player, args: string[]): void {
    const sub = (args[0] ?? 'list').toLowerCase();

    if (sub === 'list' || sub === 'l' || sub === '') {
        const list = getWhitelist(player);
        if (list.length === 0) {
            chat(player, t('cmd.wl.empty', player));
        } else {
            const sep = isZhLocale(player) ? '、' : ', ';
            const names = list.map((id) => blockName(id, player)).join(sep);
            chat(player, tf('cmd.wl.list', player, list.length, names));
        }
        return;
    }

    if (sub === 'clear' || sub === 'c') {
        clearWhitelist(player);
        bar(player, `§c${t('whitelist.cleared', player)}`);
        return;
    }

    if (sub !== 'add' && sub !== 'a' && sub !== 'remove' && sub !== 'r') {
        bar(player, t('cmd.wl.usage', player));
        return;
    }

    const id = resolveBlock(player, args[1] ?? '');
    if (!id) {
        bar(player, `§c${t('cmd.no_target', player)}`);
        return;
    }

    const name = blockName(id, player);
    if (isBuiltinForbidden(id) || isLocked(id)) {
        bar(player, tf('cmd.wl.locked', player, name));
        return;
    }

    if (sub === 'add' || sub === 'a') {
        const result = addToWhitelist(player, id);
        if (result === 'exists') {
            bar(player, tf('cmd.wl.exists', player, name));
            return;
        }
        if (result === 'full') {
            bar(player, tf('cmd.wl.full', player, WHITELIST_LIMIT));
            return;
        }
        const suffix = isNoWide(id) ? t('cmd.wl.small_only', player) : '';
        bar(player, tf('cmd.wl.added', player, name) + suffix);
        return;
    }

    const removed = removeFromWhitelist(player, id);
    bar(player, removed ? tf('cmd.wl.removed', player, name) : tf('cmd.wl.not_in', player, name));
}
