import type { Player } from '@minecraft/server';

type Row = readonly [zhCN: string, zhTW: string, enUS: string];

const TEXT = {
    // 通用
    'word.on': ['开', '開', 'On'],
    'word.off': ['关', '關', 'Off'],
    'tip.banned': ['你已被禁止使用连锁采集', '你已被禁止使用連鎖採集', 'You are banned from using vein mining'],

    // 主菜单
    'menu.title': ['连锁采集', '連鎖採集', 'Vein Mining'],
    'menu.status': ['状态', '狀態', 'Status'],
    'menu.range': ['范围', '範圍', 'Range'],
    'menu.whitelist_count': ['白名单', '白名單', 'Whitelist'],
    'menu.body': [
        '§8潜行 + 挖掘  触发连锁\n\n§7状态  %s\n§7范围  §f%s\n§7白名单  §f%s 种',
        '§8潛行 + 挖掘  觸發連鎖\n\n§7狀態  %s\n§7範圍  §f%s\n§7白名單  §f%s 種',
        '§8Sneak + mine to trigger vein mining\n\n§7Status  %s\n§7Range  §f%s\n§7Whitelist  §f%s',
    ],
    'menu.toggle': ['连锁采集', '連鎖採集', 'Vein Mining'],
    'menu.settings': ['设置', '設定', 'Settings'],
    'menu.settings_hint': ['范围 · 上限 · 行为', '範圍 · 上限 · 行為', 'Range · limits · behavior'],
    'menu.whitelist': ['白名单', '白名單', 'Whitelist'],
    'menu.whitelist_hint': ['查看与删除', '查看與刪除', 'View and remove'],
    'menu.close': ['关闭', '關閉', 'Close'],
    'btn.back': ['返回', '返回', 'Back'],
    'btn.clear': ['清空全部', '清空全部', 'Clear all'],

    // 设置页
    'settings.title': ['连锁采集设置', '連鎖採集設定', 'Vein Mining Settings'],
    'settings.section.range': ['挖掘范围', '挖掘範圍', 'Mining Area'],
    'settings.section.limit': ['连锁上限', '連鎖上限', 'Limits'],
    'settings.section.behavior': ['采集行为', '採集行為', 'Behavior'],
    'settings.section.display': ['显示', '顯示', 'Display'],
    'settings.size_x': ['长', '長', 'Length'],
    'settings.size_y': ['高', '高', 'Height'],
    'settings.size_z': ['宽', '寬', 'Width'],
    'settings.desc.range': ['普通方块按长 × 高 × 宽挖一个长方体', '普通方塊按長 × 高 × 寬挖一個長方體', 'Whitelisted blocks are mined in a box (length x height x width)'],
    'settings.desc.size_x': ['左右方向几格', '左右方向幾格', 'Blocks along X'],
    'settings.desc.size_y': ['上下方向几层', '上下方向幾層', 'Blocks along Y'],
    'settings.desc.size_z': ['前后方向几格', '前後方向幾格', 'Blocks along Z'],
    'settings.max_vein': ['最大连锁数', '最大連鎖數', 'Max blocks'],
    'settings.desc.max_vein': ['一次最多破坏多少块', '一次最多破壞多少塊', 'Maximum blocks per vein mine'],
    'settings.max_depth': ['最大搜索层数', '最大搜尋層數', 'Max search depth'],
    'settings.desc.max_depth': ['矿石/原木 BFS 最多向外扩展几层', '礦石/原木 BFS 最多向外擴展幾層', 'Maximum BFS distance from the starting block'],
    'settings.durability': ['耐久保护', '耐久保護', 'Durability guard'],
    'settings.desc.durability': ['耐久不够时少挖一些，工具至少留 1 点', '耐久不夠時少挖一些，工具至少留 1 點', 'Mine fewer blocks when durability is low, leaving at least 1'],
    'settings.collect_drops': ['掉落物集中', '掉落物集中', 'Collect drops'],
    'settings.desc.collect_drops': ['掉落物传送到挖掘起点', '掉落物傳送到挖掘起點', 'Teleport drops to the starting block'],
    'settings.auto_leaves': ['自动破叶', '自動破葉', 'Auto leaves'],
    'settings.desc.auto_leaves': ['砍树时连带破坏周围树叶', '砍樹時連帶破壞周圍樹葉', 'Also break nearby leaves when chopping a tree'],
    'settings.outline': ['轮廓预览', '輪廓預覽', 'Outline preview'],
    'settings.desc.outline': ['用粒子描出连锁范围', '用粒子描出連鎖範圍', 'Draw the vein area with particles'],
    'settings.saved': ['设置已保存', '設定已儲存', 'Settings saved'],

    // 白名单
    'whitelist.title': ['白名单', '白名單', 'Whitelist'],
    'whitelist.empty': ['§7还没有方块\n\n§8对着方块打 §f/vm:wl a §8可以添加', '§7還沒有方塊\n\n§8對著方塊打 §f/vm:wl a §8可以加入', '§7No blocks yet\n\n§8Look at a block and run §f/vm:wl a'],
    'whitelist.count': ['§7共 §f%s §7种方块\n§8点一下方块即可移除', '§7共 §f%s §7種方塊\n§8點一下方塊即可移除', '§7%s block(s)\n§8Click a block to remove it'],
    'whitelist.cleared': ['白名单已清空', '白名單已清空', 'Whitelist cleared'],
    'whitelist.removed': ['已移除 %s', '已移除 %s', 'Removed %s'],

    // 提示
    'tip.on': ['连锁采集已开启', '連鎖採集已開啟', 'Vein mining enabled'],
    'tip.off': ['连锁采集已关闭', '連鎖採集已關閉', 'Vein mining disabled'],
    'tip.outline_on': ['轮廓预览已开启', '輪廓預覽已開啟', 'Outline enabled'],
    'tip.outline_off': ['轮廓预览已关闭', '輪廓預覽已關閉', 'Outline disabled'],
    'tip.broken': ['连锁破坏了 %s 个方块', '連鎖破壞了 %s 個方塊', 'Vein-mined %s blocks'],
    'tip.durability_cut': ['耐久见底，只连锁了 %s/%s 块', '耐久見底，只連鎖了 %s/%s 塊', 'Durability low: mined %s of %s blocks'],
    'tip.tool_low': ['工具耐久不足，已停止连锁', '工具耐久不足，已停止連鎖', 'Tool durability too low, vein mining stopped'],

    // 命令
    'cmd.no_permission': ['需要 OP 权限', '需要 OP 權限', 'OP permission required'],
    'cmd.no_target': ['没有瞄准任何方块', '沒有瞄準任何方塊', 'No block targeted'],
    'cmd.banned': ['你已被管理员禁止使用连锁采集', '你已被管理員禁止使用連鎖採集', 'You are banned from using vein mining'],

    'cmd.wl.empty': ['§7白名单是空的，看着方块打 §f/vm:wl a', '§7白名單是空的，看著方塊打 §f/vm:wl a', '§7Whitelist is empty. Look at a block and run §f/vm:wl a'],
    'cmd.wl.list': ['§f白名单 §7(%s): §a%s', '§f白名單 §7(%s): §a%s', '§fWhitelist §7(%s): §a%s'],
    'cmd.wl.locked': ['§c%s §7已被锁定，连锁不了', '§c%s §7已被鎖定，無法連鎖', '§c%s §7is locked'],
    'cmd.wl.exists': ['§7%s §7已在白名单里', '§7%s §7已在白名單裡', '§7%s is already whitelisted'],
    'cmd.wl.full': ['§c白名单满了（上限 %s 种），先 /vm:wl r 删掉一些', '§c白名單滿了（上限 %s 種），先 /vm:wl r 刪除一些', '§cWhitelist is full (%s). Remove some with /vm:wl r'],
    'cmd.wl.added': ['§f%s §a已加入白名单', '§f%s §a已加入白名單', '§f%s added to whitelist'],
    'cmd.wl.small_only': [' §7· 只能小范围', ' §7· 只能小範圍', ' §7· small range only'],
    'cmd.wl.removed': ['§f%s §c已移出白名单', '§f%s §c已移出白名單', '§f%s removed from whitelist'],
    'cmd.wl.not_in': ['§7%s 不在白名单里', '§7%s 不在白名單裡', '§7%s is not whitelisted'],
    'cmd.wl.usage': ['§c用法: /vm:wl <add|remove|list|clear> §7· /vm:help wl', '§c用法: /vm:wl <add|remove|list|clear> §7· /vm:help wl', '§cUsage: /vm:wl <add|remove|list|clear> §7· /vm:help wl'],
    'cmd.cfg.usage': ['§c用法: /vm:c <toggle|outline|menu> §7· /vm:help c', '§c用法: /vm:c <toggle|outline|menu> §7· /vm:help c', '§cUsage: /vm:c <toggle|outline|menu> §7· /vm:help c'],

    // 管理命令
    'ad.header': [
        '§8── §f管理 §e/vm:ad §8(OP) ──\n§e/vm:ad bl add|remove|list\n§7   禁大范围：默认不连锁，白名单后只能小范围\n§e/vm:ad lk add|remove|list\n§7   锁定：白名单怎么写都不会连锁它\n§e/vm:ad pb add|remove|list\n§7   玩家黑名单：这个人整个模组都用不了\n§7详情：§f/vm:help ad',
        '§8── §f管理 §e/vm:ad §8(OP) ──\n§e/vm:ad bl add|remove|list\n§7   禁大範圍：預設不連鎖，白名單後只能小範圍\n§e/vm:ad lk add|remove|list\n§7   鎖定：白名單怎麼寫都不會連鎖它\n§e/vm:ad pb add|remove|list\n§7   玩家黑名單：這個人整個模組都用不了\n§7詳情：§f/vm:help ad',
        '§8── §fAdmin §e/vm:ad §8(OP) ──\n§e/vm:ad bl add|remove|list\n§7   No wide mining: off by default; whitelist allows box only\n§e/vm:ad lk add|remove|list\n§7   Locked: never vein-mined\n§e/vm:ad pb add|remove|list\n§7   Player ban: disables the whole addon for that player\n§7Details: §f/vm:help ad',
    ],
    'ad.bl_empty': ['§7禁大范围是空的，看着方块打 §f/vm:ad bl a', '§7禁大範圍是空的，看著方塊打 §f/vm:ad bl a', '§7No-wide list is empty. Look at a block and run §f/vm:ad bl a'],
    'ad.bl_list': ['§f禁大范围 §7(%s): §c%s', '§f禁大範圍 §7(%s): §c%s', '§fNo-wide §7(%s): §c%s'],
    'ad.bl_added': ['§f%s §c已加入禁大范围 §7（默认不连锁，白名单后只能小范围）', '§f%s §c已加入禁大範圍 §7（預設不連鎖，白名單後只能小範圍）', '§f%s added to no-wide list'],
    'ad.bl_exists': ['§7%s 已经在禁大范围里', '§7%s 已經在禁大範圍裡', '§7%s is already in the no-wide list'],
    'ad.bl_removed': ['§f%s §a已移出禁大范围', '§f%s §a已移出禁大範圍', '§f%s removed from no-wide list'],
    'ad.bl_not_in': ['§7%s 不在禁大范围里', '§7%s 不在禁大範圍裡', '§7%s is not in the no-wide list'],
    'ad.bl_locked': ['§7%s §7已锁定，比禁大范围更彻底', '§7%s §7已鎖定，比禁大範圍更徹底', '§7%s is locked'],
    'ad.lk_list': ['§f锁定方块 §7· 内置 §e%s §7个（不可改）', '§f鎖定方塊 §7· 內建 §e%s §7個（不可改）', '§fLocked §7· built-in: §e%s'],
    'ad.lk_empty': ['§7自己锁的是空的，看着方块打 §f/vm:ad lk a', '§7自己鎖的是空的，看著方塊打 §f/vm:ad lk a', '§7No custom locked blocks. Look at a block and run §f/vm:ad lk a'],
    'ad.lk_custom': ['§7自锁 §e%s §7个: §c%s', '§7自鎖 §e%s §7個: §c%s', '§7Custom §e%s: §c%s'],
    'ad.lk_builtin_title': ['§f内置锁定方块 §7(%s)', '§f內建鎖定方塊 §7(%s)', '§fBuilt-in locked §7(%s)'],
    'ad.lk_builtin_list': ['§8%s', '§8%s', '§8%s'],
    'ad.lk_added': ['§f%s §c已锁定 §7（白名单怎么写都不连锁）', '§f%s §c已鎖定 §7（白名單怎麼寫都不連鎖）', '§f%s locked'],
    'ad.lk_exists': ['§7%s 已经锁定了', '§7%s 已經鎖定了', '§7%s is already locked'],
    'ad.lk_builtin_exists': ['§7%s §7是内置锁定，本来就生效', '§7%s §7是內建鎖定，本來就生效', '§7%s is already locked by default'],
    'ad.lk_removed': ['§f%s §a已解锁', '§f%s §a已解鎖', '§f%s unlocked'],
    'ad.lk_not_in': ['§7%s 不在锁定名单里', '§7%s 不在鎖定名單裡', '§7%s is not locked'],
    'ad.lk_builtin_immutable': ['§c%s §7是内置锁定，删不掉', '§c%s §7是內建鎖定，刪不掉', '§c%s is built-in and cannot be removed'],
    'ad.pb_empty': ['§7玩家黑名单是空的，用 §f/vm:ad pb a <玩家名>', '§7玩家黑名單是空的，用 §f/vm:ad pb a <玩家名>', '§7Player ban list is empty. Use §f/vm:ad pb a <name>'],
    'ad.pb_list': ['§f玩家黑名单 §7(%s): §c%s', '§f玩家黑名單 §7(%s): §c%s', '§fBanned players §7(%s): §c%s'],
    'ad.pb_added': ['§f%s §c已被禁止使用连锁采集', '§f%s §c已被禁止使用連鎖採集', '§f%s banned from vein mining'],
    'ad.pb_exists': ['§7%s 已经在玩家黑名单里', '§7%s 已經在玩家黑名單裡', '§7%s is already banned'],
    'ad.pb_removed': ['§f%s §a已恢复使用权限', '§f%s §a已恢復使用權限', '§f%s unbanned'],
    'ad.pb_not_in': ['§7%s 不在玩家黑名单里', '§7%s 不在玩家黑名單裡', '§7%s is not banned'],
    'ad.pb_self': ['§c不能把自己加进玩家黑名单', '§c不能把自己加進玩家黑名單', '§cYou cannot ban yourself'],
    'ad.pb_need_name': ['§c要填玩家名，例：/vm:ad pb a Steve', '§c要填玩家名，例：/vm:ad pb a Steve', '§cPlayer name required, e.g. /vm:ad pb a Steve'],
    'ad.usage_bl': ['§c用法: /vm:ad bl <add|remove|list> [方块] §7· /vm:help ad', '§c用法: /vm:ad bl <add|remove|list> [方塊] §7· /vm:help ad', '§cUsage: /vm:ad bl <add|remove|list> [block] §7· /vm:help ad'],
    'ad.usage_lk': ['§c用法: /vm:ad lk <add|remove|list|builtin> [方块] §7· /vm:help ad', '§c用法: /vm:ad lk <add|remove|list|builtin> [方塊] §7· /vm:help ad', '§cUsage: /vm:ad lk <add|remove|list|builtin> [block] §7· /vm:help ad'],
    'ad.usage_pb': ['§c用法: /vm:ad pb <add|remove|list> <玩家名>', '§c用法: /vm:ad pb <add|remove|list> <玩家名>', '§cUsage: /vm:ad pb <add|remove|list> <name>'],

    // 帮助
    'help.overview': [
        '§8───── §fVeinMinerTurbo§8 ─────\n§7玩法：§f潜行 §7+ §f挖掘 §7＝连锁采集\n\n§e/vm:wl  §7个人白名单\n§e/vm:c   §7设置与开关\n§e/vm:ad  §7管理命令 §8(仅 OP)\n\n§7看单个模块：§f/vm:help <wl|c|ad>',
        '§8───── §fVeinMinerTurbo§8 ─────\n§7玩法：§f潛行 §7+ §f挖掘 §7＝連鎖採集\n\n§e/vm:wl  §7個人白名單\n§e/vm:c   §7設定與開關\n§e/vm:ad  §7管理命令 §8(僅 OP)\n\n§7看單個模組：§f/vm:help <wl|c|ad>',
        '§8───── §fVeinMinerTurbo§8 ─────\n§7Sneak §7+ §fmine §7= vein mining\n\n§e/vm:wl  §7Personal whitelist\n§e/vm:c   §7Settings and toggles\n§e/vm:ad  §7Admin §8(OP only)\n\n§7Topics: §f/vm:help <wl|c|ad>',
    ],
    'help.wl': [
        '§8── §f白名单 §e/vm:wl §8──\n§e/vm:wl add §7[方块]    §8加（a）\n§e/vm:wl remove §7[方块] §8删（r）\n§e/vm:wl list           §8查看（l）\n§e/vm:wl clear          §8清空（c）\n\n§7方块 ID 可以不填，不填就用你正瞄准的方块。\n§7矿石原木整条挖；普通方块按设置的§f长/高/宽§7挖。',
        '§8── §f白名單 §e/vm:wl §8──\n§e/vm:wl add §7[方塊]    §8加（a）\n§e/vm:wl remove §7[方塊] §8刪（r）\n§e/vm:wl list           §8查看（l）\n§e/vm:wl clear          §8清空（c）\n\n§7方塊 ID 可以不填，不填就用你正瞄準的方塊。\n§7礦石原木整條挖；普通方塊按設定的§f長/高/寬§7挖。',
        '§8── §fWhitelist §e/vm:wl §8──\n§e/vm:wl add §7[block]    §8Add (a)\n§e/vm:wl remove §7[block] §8Remove (r)\n§e/vm:wl list             §8List (l)\n§e/vm:wl clear            §8Clear (c)\n\n§7Block ID is optional; defaults to the targeted block.\n§7Ores and logs use BFS; other blocks use the configured box size.',
    ],
    'help.cfg': [
        '§8── §f设置 §e/vm:c §8──\n§e/vm:c toggle   §7连锁开关（t）\n§e/vm:c outline  §7轮廓预览开关（o）\n§e/vm:c menu     §7打开设置菜单（m）\n\n§7设置菜单可调整范围、最大连锁数、搜索层数、耐久保护等。',
        '§8── §f設定 §e/vm:c §8──\n§e/vm:c toggle   §7連鎖開關（t）\n§e/vm:c outline  §7輪廓預覽開關（o）\n§e/vm:c menu     §7開啟設定選單（m）\n\n§7設定選單可調整範圍、最大連鎖數、搜尋層數、耐久保護等。',
        '§8── §fSettings §e/vm:c §8──\n§e/vm:c toggle   §7Vein mining on/off (t)\n§e/vm:c outline  §7Outline preview on/off (o)\n§e/vm:c menu     §7Open settings menu (m)\n\n§7The menu adjusts range, max blocks, search depth, durability guard and more.',
    ],
    'help.ad': [
        '§8── §f管理 §e/vm:ad §8(OP) ──\n§e/vm:ad bl add §7[方块]    §8禁大范围（a）\n§e/vm:ad bl remove §7[方块] §8移出（r）\n§e/vm:ad bl list            §8查看（l）\n§e/vm:ad lk add §7[方块]    §8锁定（a）\n§e/vm:ad lk list            §8查看（l）· §7bi 看内置\n§e/vm:ad pb add §7<玩家名>   §8禁用该玩家（a）\n§e/vm:ad pb remove §7<名字>  §8恢复（r）· §7list 查看\n\n§7禁大范围：默认不连锁；加白名单后只能小范围挖。\n§7锁定：任何情况都不连锁；基岩等内置锁定删不掉。\n§7玩家黑名单：连锁采集和所有命令全部失效。',
        '§8── §f管理 §e/vm:ad §8(OP) ──\n§e/vm:ad bl add §7[方塊]    §8禁大範圍（a）\n§e/vm:ad bl remove §7[方塊] §8移出（r）\n§e/vm:ad bl list            §8查看（l）\n§e/vm:ad lk add §7[方塊]    §8鎖定（a）\n§e/vm:ad lk list            §8查看（l）· §7bi 看內建\n§e/vm:ad pb add §7<玩家名>   §8禁用該玩家（a）\n§e/vm:ad pb remove §7<名字>  §8恢復（r）· §7list 查看\n\n§7禁大範圍：預設不連鎖；加白名單後只能小範圍挖。\n§7鎖定：任何情況都不連鎖；基岩等內建鎖定刪不掉。\n§7玩家黑名單：連鎖採集和所有命令全部失效。',
        '§8── §fAdmin §e/vm:ad §8(OP) ──\n§e/vm:ad bl add|remove|list [block]\n§7   No-wide: disabled by default; whitelist allows box only\n§e/vm:ad lk add|remove|list [block] · bi\n§7   Locked: never vein-mined\n§e/vm:ad pb add|remove|list <name>\n§7   Player ban: disables mining and commands\n\n§7No-wide: off unless whitelisted, then box only.\n§7Locked: never vein-mined; built-in locks cannot be removed.\n§7Player ban: disables vein mining and all commands for that player.',
    ],
    'help.ad_denied': ['§7管理命令只有 OP 能用；你需要的都在 §f/vm:help', '§7管理命令只有 OP 能用；你需要的都在 §f/vm:help', '§7Admin commands are OP only. See §f/vm:help'],
    'help.unknown': ['§7没有 §f%s§7 这个模块。可选的：§fwl§7 / §fc§7 / §fad§7', '§7沒有 §f%s§7 這個模組。可選的：§fwl§7 / §fc§7 / §fad§7', '§7Unknown topic §f%s§7. Available: §fwl§7 / §fc§7 / §fad§7'],
} as const satisfies Record<string, Row>;

export type TextKey = keyof typeof TEXT;

function localeIndex(player?: Player): 0 | 1 | 2 {
    let locale = 'zh_CN';
    try {
        locale = player?.clientSystemInfo?.locale ?? 'en_US';
    } catch {
        // 客户端信息不可用时按简体中文处理
    }
    const l = locale.toLowerCase().replace('-', '_');
    if (l.startsWith('zh')) {
        return l.includes('tw') || l.includes('hk') || l.includes('mo') || l.includes('hant') ? 1 : 0;
    }
    return 2;
}

export function isZhLocale(player?: Player): boolean {
    return localeIndex(player) !== 2;
}

export function t(key: TextKey, player?: Player): string {
    return TEXT[key][localeIndex(player)];
}

/** 依次替换文本中的 %s */
export function tf(key: TextKey, player?: Player, ...args: Array<string | number>): string {
    let out: string = TEXT[key][localeIndex(player)];
    for (const arg of args) out = out.replace('%s', String(arg));
    return out;
}

export const TAG = '§8[VMT]§r';

export function tagged(key: TextKey, player?: Player, ...args: Array<string | number>): string {
    return `${TAG} ${tf(key, player, ...args)}`;
}
