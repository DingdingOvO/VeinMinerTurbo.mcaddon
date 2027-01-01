import type { Player } from '@minecraft/server';
import { runWhitelist } from './whitelist';
import { runSettings } from './settings';
import { runAdmin } from './admin';
import { runHelp } from './help';

export type ModuleId = 'wl' | 'cfg' | 'ad' | 'help';

export function runAction(player: Player, module: ModuleId, args: string[]): void {
    switch (module) {
        case 'wl': return runWhitelist(player, args);
        case 'cfg': return runSettings(player, args);
        case 'ad': return runAdmin(player, args);
        case 'help': return runHelp(player, args);
    }
}
