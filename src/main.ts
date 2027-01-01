import { registerCommands } from './commands/register';
import { startCommandQueue } from './commands/queue';
import { registerVeinMiner } from './core/veinminer';
import { startOutlineLoop } from './core/outline';

// 顶层运行在 early execution：只能做事件订阅/命令注册，不能读写世界数据
registerVeinMiner();
registerCommands();
startCommandQueue();
startOutlineLoop();

console.log('[VMT] VeinMinerTurbo loaded');
