import * as fs from 'fs';
import * as vscode from 'vscode';
import { Service } from '../models/inventory';
import { RustAdapter } from './rustAdapter';
import { BackupManager } from './backupManager';

export class Fixer {
    private rustAdapter: RustAdapter;
    private backupManager: BackupManager;

    constructor(context: vscode.ExtensionContext) {
        this.rustAdapter = new RustAdapter(context);
        this.backupManager = new BackupManager(context);
    }

    async applyFixes(services: Service[], options: { dryRun?: boolean, accessLevel?: 'user' | 'root' } = {}): Promise<string[]> {
        const riskyServices = services.filter(s => s.riskLevel === 'Critical' || s.riskLevel === 'Moderate');
        const fixPlan: string[] = [];

        if (riskyServices.length === 0) {
            vscode.window.showInformationMessage('No risky services found to fix.');
            return [];
        }

        const filesToFix = new Set<string>(riskyServices.map(s => s.sourceFile));
        const fileList = Array.from(filesToFix);

        // 3. Backup (only if not dryRun)
        let backupId: string = '';
        if (!options.dryRun) {
            try {
                backupId = await this.backupManager.createBackup(fileList);
            } catch (e) {
                vscode.window.showErrorMessage('Failed to create backup. Aborting fix.');
                return [];
            }
        }

        // 4. Apply Fixes
        try {
            for (const file of fileList) {
                let content = options.dryRun ? '' : await fs.promises.readFile(file, 'utf8');
                const servicesInFile = riskyServices.filter(s => s.sourceFile === file);
                let modified = false;

                for (const service of servicesInFile) {
                    const min = options.accessLevel === 'root' ? 100 : 20000;
                    const max = options.accessLevel === 'root' ? 1023 : 65000;

                    const newPort = await this.rustAdapter.generatePort(`${service.name}-${Date.now()}`, min, max);
                    fixPlan.push(`${service.name}: ${service.port} -> ${newPort} (${file})`);

                    if (!options.dryRun) {
                        const portRegex = new RegExp(`\\b${service.port}\\b`, 'g');
                        if (portRegex.test(content)) {
                            content = content.replace(portRegex, newPort.toString());
                            modified = true;
                        }
                    }
                }

                if (modified && !options.dryRun) {
                    await fs.promises.writeFile(file, content, 'utf8');
                }
            }

            if (!options.dryRun) {
                vscode.window.showInformationMessage('Applied fixes to all files.');
            }
            return fixPlan;
        } catch (error) {
            console.error('Error applying fixes:', error);
            if (!options.dryRun && backupId) {
                vscode.window.showErrorMessage('Error applying fixes. Rolling back...');
                await this.backupManager.restoreBackup(backupId, fileList);
                vscode.window.showInformationMessage('Rollback completed.');
            }
            throw error;
        }
    }

    dispose() {
        this.rustAdapter.dispose();
    }
}
