import {
    system, CommandPermissionLevel, CustomCommandParamType, CustomCommandStatus,
    type CustomCommandParameter,
} from '@minecraft/server';
import { enqueue } from './queue';
import type { ModuleId } from './router';

const ENUMS: Record<string, string[]> = {
    'vm:help_mod': ['wl', 'c', 'ad'],
    'vm:wl_act': ['add', 'a', 'remove', 'r', 'list', 'l', 'clear', 'c'],
    'vm:cfg_act': ['toggle', 't', 'outline', 'o', 'menu', 'm'],
    'vm:ad_grp': ['bl', 'lk', 'pb'],
    'vm:ad_act': ['add', 'a', 'remove', 'r', 'list', 'l', 'builtin', 'bi'],
};

const enumParam = (name: string): CustomCommandParameter => ({ name, type: CustomCommandParamType.Enum });
const stringParam = (name: string): CustomCommandParameter => ({ name, type: CustomCommandParamType.String });

interface CommandDef {
    name: string;
    description: string;
    module: ModuleId;
    params: CustomCommandParameter[];
}

const COMMANDS: CommandDef[] = [
    { name: 'vm:help', description: 'Show command help', module: 'help', params: [enumParam('vm:help_mod')] },
    { name: 'vm:h', description: 'Show command help', module: 'help', params: [enumParam('vm:help_mod')] },
    { name: 'vm:wl', description: 'Personal whitelist', module: 'wl', params: [enumParam('vm:wl_act'), stringParam('block')] },
    { name: 'vm:whitelist', description: 'Personal whitelist', module: 'wl', params: [enumParam('vm:wl_act'), stringParam('block')] },
    { name: 'vm:c', description: 'Settings and toggles', module: 'cfg', params: [enumParam('vm:cfg_act')] },
    { name: 'vm:cfg', description: 'Settings and toggles', module: 'cfg', params: [enumParam('vm:cfg_act')] },
    { name: 'vm:ad', description: 'Admin commands (OP)', module: 'ad', params: [enumParam('vm:ad_grp'), enumParam('vm:ad_act'), stringParam('target')] },
    { name: 'vm:admin', description: 'Admin commands (OP)', module: 'ad', params: [enumParam('vm:ad_grp'), enumParam('vm:ad_act'), stringParam('target')] },
];

function toText(value: unknown): string {
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (value && typeof value === 'object' && 'id' in value) {
        const id = (value as { id?: unknown }).id;
        if (typeof id === 'string') return id;
    }
    return '';
}

export function registerCommands(): void {
    try {
        system.beforeEvents.startup.subscribe((event) => {
            const registry = event.customCommandRegistry;

            for (const [name, values] of Object.entries(ENUMS)) {
                try {
                    registry.registerEnum(name, values);
                } catch (error) {
                    console.warn(`[VMT] registerEnum ${name} failed: ${error}`);
                }
            }

            for (const def of COMMANDS) {
                try {
                    registry.registerCommand(
                        {
                            name: def.name,
                            description: def.description,
                            permissionLevel: CommandPermissionLevel.Any,
                            cheatsRequired: false,
                            optionalParameters: def.params,
                        },
                        (origin, ...args) => {
                            const player = origin.sourceEntity;
                            if (!player || player.typeId !== 'minecraft:player') {
                                return { status: CustomCommandStatus.Failure, message: 'Players only' };
                            }
                            enqueue(player.id, def.module, def.params.map((_, i) => toText(args[i])));
                            return { status: CustomCommandStatus.Success };
                        },
                    );
                } catch (error) {
                    console.warn(`[VMT] register ${def.name} failed: ${error}`);
                }
            }
        });
    } catch (error) {
        console.warn(`[VMT] custom commands unavailable: ${error}`);
    }
}
