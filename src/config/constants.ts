export const DEFAULT_MAX_VEIN = 64;
export const HARD_MAX_VEIN = 256;

/** BFS 扫描超时（毫秒） */
export const SCAN_TIMEOUT_MS = 100;
/** BFS 最大迭代次数，防止极端矿脉拖死主线程 */
export const MAX_BFS_ITERATIONS = 20_000;

/** 树叶扫描半径（曼哈顿距离） */
export const LEAF_SCAN_RADIUS = 4;
export const LEAF_MAX_COUNT = 64;
const LEAF_SCAN_MAX_READS = 6_000;

export { LEAF_SCAN_MAX_READS };

export const DEFAULT_CUBE_SIZE = 3;
export const CUBE_SIZE_MIN = 1;
export const CUBE_SIZE_MAX = 7;

export const DEFAULT_MAX_DEPTH = 8;
export const MAX_DEPTH_MIN = 1;
export const MAX_DEPTH_MAX = 32;

/** 每连锁破坏多少块扣 1 点耐久 */
export const BLOCKS_PER_WEAR = 4;

/** 每 tick 最多破坏多少块 */
export const BREAK_BATCH_SIZE = 20;

export const WHITELIST_LIMIT = 64;
