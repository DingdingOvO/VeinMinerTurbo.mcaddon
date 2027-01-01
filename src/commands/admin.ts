import type { Player } from '@minecraft/server';
import {
    addBannedPlayer, addLock, addNoWide, isLocked,
    listBannedPlayers, listLocked, listNoWide,
    removeBannedPlayer, removeLock, removeNoWide,
} from '../config/lists';
import { FORBIDDEN_IDS, isBuiltinForbidden } from '../config/blocks';
import { blockName } from '../data/BlockNames';
import { isZhLocale, t, tf } from '../utils/lang';
import { bar, chat, isOp, resolveBlock } from './shared';

const SEP = (player: Player): string => (isZhLocale(player) ? '、' : ', ');

export function runAdmin(player: Player, args: string[]): void {
    if (!isOp(player)) {
        bar(player, `§c${t('cmd.no_permission', player)}`);
        return;
    }

    const group = (args[0] ?? '').toLowerCase();
    if (group === 'bl' || group === 'blocklist') {
        runBlocklist(player, args, false);
        return;
    }
    if (group === 'lk' || group === 'lock' || group === 'sl' || group === 'strong') {
        runBlocklist(player, args, true);
        return;
    }
    if (group === 'pb' || group === 'player' || group === 'players') {
        runPlayerBan(player, args);
        return;
    }
    chat(player, t('ad.header', player));
}

function runBlocklist(player: Player, args: string[], locked: boolean): void {
    const action = (args[1] ?? 'list').toLowerCase();
    const usage = t(locked ? 'ad.usage_lk' : 'ad.usage_bl', player);

    if (action === 'list' || action === 'l' || action === '') {
        if (locked) {
            chat(player, tf('ad.lk_list', player, FORBIDDEN_IDS.length));
            const custom = listLocked();
            if (custom.length === 0) {
                chat(player, t('ad.lk_empty', player));
            } else {
                const names = custom.map((id) => blockName(id, player)).join(SEP(player));
                chat(player, tf('ad.lk_custom', player, custom.length, names));
            }
            return;
        }
        const list = listNoWide();
        if (list.length === 0) {
            chat(player, t('ad.bl_empty', player));
        } else {
            const names = list.map((id) => blockName(id, player)).join(SEP(player));
            chat(player, tf('ad.bl_list', player, list.length, names));
        }
        return;
    }

    if (locked && (action === 'builtin' || action === 'bi')) {
        chat(player, tf('ad.lk_builtin_title', player, FORBIDDEN_IDS.length));
        chat(player, tf('ad.lk_builtin_list', player, FORBIDDEN_IDS.map((id) => blockName(id, player)).join(SEP(player))));
        return;
    }

    if (action !== 'add' && action !== 'a' && action !== 'remove' && action !== 'r') {
        bar(player, usage);
        return;
    }

    const id = resolveBlock(player, args[2] ?? '');
    if (!id) {
        bar(player, `§c${t('cmd.no_target', player)}`);
        return;
    }
    const name = blockName(id, player);

    if (action === 'add' || action === 'a') {
        if (isBuiltinForbidden(id)) {
            bar(player, tf('ad.lk_builtin_exists', player, name));
            return;
        }
        if (locked) {
            const added = addLock(id);
            bar(player, added ? tf('ad.lk_added', player, name) : tf('ad.lk_exists', player, name));
            return;
        }
        if (isLocked(id)) {
            bar(player, tf('ad.bl_locked', player, name));
            return;
        }
        const added = addNoWide(id);
        bar(player, added ? tf('ad.bl_added', player, name) : tf('ad.bl_exists', player, name));
        return;
    }

    if (locked) {
        if (isBuiltinForbidden(id)) {
            bar(player, tf('ad.lk_builtin_immutable', player, name));
            return;
        }
        bar(player, removeLock(id) ? tf('ad.lk_removed', player, name) : tf('ad.lk_not_in', player, name));
        return;
    }
    bar(player, removeNoWide(id) ? tf('ad.bl_removed', player, name) : tf('ad.bl_not_in', player, name));
}

function runPlayerBan(player: Player, args: string[]): void {
    const action = (args[1] ?? 'list').toLowerCase();

    if (action === 'list' || action === 'l' || action === '') {
        const list = listBannedPlayers();
        if (list.length === 0) {
            chat(player, t('ad.pb_empty', player));
        } else {
            chat(player, tf('ad.pb_list', player, list.length, list.join(SEP(player))));
        }
        return;
    }

    if (action !== 'add' && action !== 'a' && action !== 'remove' && action !== 'r') {
        bar(player, t('ad.usage_pb', player));
        return;
    }

    const name = (args[2] ?? '').trim();
    if (!name) {
        bar(player, t('ad.pb_need_name', player));
        return;
    }
    if (name.toLowerCase() === player.name.toLowerCase()) {
        bar(player, t('ad.pb_self', player));
        return;
    }

    if (action === 'add' || action === 'a') {
        const added = addBannedPlayer(name);
        chat(player, added ? tf('ad.pb_added', player, name) : tf('ad.pb_exists', player, name));
        return;
    }
    chat(player, removeBannedPlayer(name) ? tf('ad.pb_removed', player, name) : tf('ad.pb_not_in', player, name));
}
