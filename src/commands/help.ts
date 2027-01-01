import type { Player } from '@minecraft/server';
import { t, tf } from '../utils/lang';
import { chat, isOp } from './shared';

export function runHelp(player: Player, args: string[]): void {
    const topic = (args[0] ?? '').toLowerCase();

    if (!topic) {
        chat(player, t('help.overview', player));
        return;
    }
    if (topic === 'wl' || topic === 'whitelist' || topic === 'w') {
        chat(player, t('help.wl', player));
        return;
    }
    if (topic === 'c' || topic === 'cfg' || topic === 'config' || topic === 's') {
        chat(player, t('help.cfg', player));
        return;
    }
    if (topic === 'ad' || topic === 'admin') {
        chat(player, isOp(player) ? t('help.ad', player) : t('help.ad_denied', player));
        return;
    }
    chat(player, tf('help.unknown', player, topic));
}
