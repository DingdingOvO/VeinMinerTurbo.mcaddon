import type { Player } from '@minecraft/server';
import { getOutline, getToggle, setOutline, setToggle } from '../config/settings';
import { showMenu } from '../ui/menu';
import { t } from '../utils/lang';
import { bar } from './shared';

export function runSettings(player: Player, args: string[]): void {
    const sub = (args[0] ?? '').toLowerCase();

    if (sub === 'toggle' || sub === 't') {
        const next = !getToggle(player);
        setToggle(player, next);
        bar(player, t(next ? 'tip.on' : 'tip.off', player));
        return;
    }

    if (sub === 'outline' || sub === 'o') {
        const next = !getOutline(player);
        setOutline(player, next);
        bar(player, t(next ? 'tip.outline_on' : 'tip.outline_off', player));
        return;
    }

    if (sub === 'menu' || sub === 'm' || sub === '') {
        void showMenu(player);
        return;
    }

    bar(player, t('cmd.cfg.usage', player));
}
