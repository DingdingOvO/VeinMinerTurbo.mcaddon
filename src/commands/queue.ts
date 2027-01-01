import { system, world, type Player } from '@minecraft/server';
import { isOp } from './shared';
import { runAction, type ModuleId } from './router';
import { isPlayerBanned } from '../config/lists';
import { t } from '../utils/lang';

export interface CommandRequest {
    playerId: string;
    module: ModuleId;
    args: string[];
}

const pending: CommandRequest[] = [];

export function enqueue(playerId: string, module: ModuleId, args: string[]): void {
    pending.push({ playerId, module, args });
}

/**
 * 自定义命令回调运行在 restricted execution 中，不能直接操作世界或打开表单，
 * 所以回调只入队，真正的处理放在每 tick 的普通执行上下文里。
 */
export function startCommandQueue(): void {
    system.runInterval(() => {
        const request = pending.shift();
        if (!request) return;

        const player = world.getAllPlayers().find((p) => p.id === request.playerId);
        if (!player) return;

        if (isPlayerBanned(player) && !isOp(player)) {
            safeMessage(player, t('cmd.banned', player));
            return;
        }

        try {
            runAction(player, request.module, request.args);
        } catch (error) {
            console.warn(`[VMT] command ${request.module} failed: ${error}`);
        }
    }, 1);
}

function safeMessage(player: Player, text: string): void {
    try {
        player.sendMessage(text);
    } catch {
        // 玩家刚退出
    }
}
