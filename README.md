# VeinMinerTurbo

Minecraft 基岩版连锁采集行为包。只有一个行为包，不需要资源包。

适配基岩版 26.70 / 26.71，依赖 `@minecraft/server` 2.12.0 与 `@minecraft/server-ui` 2.4.0。

## 玩法

| 操作 | 结果 |
|---|---|
| 潜行 + 挖矿石、原木 | 沿连通的同类方块整条破坏 |
| 潜行 + 挖个人白名单里的普通方块 | 以该方块为中心，按设置的长/高/宽破坏一个长方体（只破坏同类方块） |
| 不潜行 | 正常单块破坏 |

- 创造模式不触发
- 工具每连锁破坏 4 块扣 1 点耐久，最多扣到差 1 点报废
- 开启「耐久保护」后，按剩余耐久截断连锁数量，并提示实际破坏了多少块
- 原木开启「自动破叶」时，会额外破坏附近树叶
- 掉落物按内置表结算：矿石支持精准采集与时运（近似原版），树叶按概率掉落树苗，其余方块默认掉落自身；矿石经验直接加到玩家身上
- 掉落物集中开启时，连锁产生的掉落物会传送到破坏起点

## 命令

全部是 `vm:` 命名空间的自定义命令，`permissionLevel: Any` 且 `cheatsRequired: false`，普通成员可用。

| 命令 | 简写 | 作用 |
|---|---|---|
| `/vm:wl add [方块]` | `/vm:wl a` | 加入个人白名单（不填 ID 就用瞄准的方块） |
| `/vm:wl remove [方块]` | `/vm:wl r` | 移除 |
| `/vm:wl list` | `/vm:wl l` | 查看 |
| `/vm:wl clear` | `/vm:wl c` | 清空 |
| `/vm:c toggle` | `/vm:c t` | 连锁开关 |
| `/vm:c outline` | `/vm:c o` | 轮廓预览开关 |
| `/vm:c menu` | `/vm:c m` | 打开设置菜单 |
| `/vm:help [wl\|c\|ad]` | `/vm:h` | 命令说明 |

管理命令（仅 OP）：

| 命令 | 作用 |
|---|---|
| `/vm:ad bl add\|remove\|list` | 禁大范围：默认不连锁，加入个人白名单后只能按长方体挖 |
| `/vm:ad lk add\|remove\|list` / `bi` | 锁定：任何情况都不连锁；`bi` 查看内置锁定清单 |
| `/vm:ad pb add\|remove\|list` | 玩家黑名单：该玩家的连锁与全部命令失效 |

## 判定顺序

```
锁定（内置 + OP 锁定）        → 跳过
管理员设的「禁大范围」         → 没加个人白名单就跳过，加了只按长方体挖
矿石 / 原木                   → 整条连通
个人白名单里的普通方块         → 长方体范围
其它                          → 跳过
```

## 项目结构

```
src/
├── main.ts                 # 注册事件、命令、描边循环
├── commands/
│   ├── register.ts         # 自定义命令与枚举注册
│   ├── queue.ts            # 命令执行队列（脱离 restricted execution）
│   ├── router.ts           # 命令路由
│   ├── shared.ts           # 回显、OP 判断、方块 ID 解析
│   ├── whitelist.ts        # /vm:wl
│   ├── settings.ts         # /vm:c
│   ├── admin.ts            # /vm:ad
│   └── help.ts             # /vm:help
├── core/
│   ├── veinminer.ts        # 破坏事件 → 判定 → 扫描 → 提交队列
│   ├── scan.ts             # BFS / 长方体 / 树叶扫描
│   ├── breakQueue.ts       # 分 tick 破坏、掉落、耐久结算
│   └── outline.ts          # 粒子轮廓预览
├── config/
│   ├── constants.ts        # 默认值与上限
│   ├── blocks.ts           # 矿石/原木/树叶/禁止方块表与模式判定
│   ├── settings.ts         # 玩家设置（DynamicProperty）
│   └── lists.ts            # 禁大范围 / 锁定 / 玩家黑名单
├── data/
│   ├── Whitelist.ts        # 个人白名单
│   ├── BlockNames.ts       # 方块中文名
│   └── BlockIcons.ts       # 方块图标路径
├── ui/menu.ts              # 主菜单、CustomForm 设置页、白名单页
└── utils/
    ├── lang.ts             # 内嵌三语文本
    ├── item.ts             # 手持物品、附魔、耐久
    └── drops.ts            # 掉落与经验
```

## 构建

```bash
npm install
npm run typecheck
npm run build            # 编译 + 打包到 upload/
node build.mjs --watch   # 只编译，监听改动
```

产物：`upload/VeinMinerTurbo-vX.Y.Z.mcaddon`（内含单个 `.mcpack`）。

## 语言

脚本内嵌简体中文 / 繁體中文 / English 三套文本，按 `player.clientSystemInfo.locale` 选择，不依赖资源包。
