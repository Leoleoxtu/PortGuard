import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';

export interface PortGuardConfig {
    safePorts: number[];
    exclude: string[];
    defaultSecurityLevel: string;
}

export class ConfigManager {
    private config: PortGuardConfig;

    constructor() {
        this.config = this.loadConfig();
    }

    private loadConfig(): PortGuardConfig {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        const defaultConfig: PortGuardConfig = {
            safePorts: [80, 443],
            exclude: ['node_modules', '.git', 'dist', 'out', '.portguard_backup'],
            defaultSecurityLevel: 'high'
        };

        if (workspaceFolders) {
            const configPath = path.join(workspaceFolders[0].uri.fsPath, '.portguardrc');
            if (fs.existsSync(configPath)) {
                try {
                    const content = fs.readFileSync(configPath, 'utf8');
                    const userConfig = JSON.parse(content);
                    // Merge array items instead of replace? Or replace?
                    // Typically user config overrides.
                    // Let's merging exclusions for safety but replace others.
                    return {
                        ...defaultConfig,
                        ...userConfig,
                        exclude: [...new Set([...defaultConfig.exclude, ...(userConfig.exclude || [])])]
                    };
                } catch (e) {
                    console.error('Failed to parse .portguardrc', e);
                }
            }
        }
        return defaultConfig;
    }

    getConfig(): PortGuardConfig {
        return this.config;
    }

    reload() {
        this.config = this.loadConfig();
    }
}
