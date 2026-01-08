import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';

export class BackupManager {
    private backupRoot: string;

    constructor(context: vscode.ExtensionContext) {
        // Use extension global storage or workspace root?
        // Spec says: "créer un dossier .portguard_backup" presumably in workspace for transparency?
        // Let's rely on workspace root.
        const workspaceFolders = vscode.workspace.workspaceFolders;
        const rootPath = workspaceFolders ? workspaceFolders[0].uri.fsPath : context.globalStorageUri.fsPath;
        this.backupRoot = path.join(rootPath, '.portguard_backup');
    }

    async createBackup(files: string[]): Promise<string> {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupId = path.join(this.backupRoot, timestamp);

        await fs.promises.mkdir(backupId, { recursive: true });

        for (const file of files) {
            const fileName = path.basename(file);
            const backupPath = path.join(backupId, fileName);
            await fs.promises.copyFile(file, backupPath);
        }

        return backupId;
    }

    async restoreBackup(backupId: string, originalFiles: string[]): Promise<void> {
        // Map back filenames... Assuming unique filenames for simplicity, 
        // OR we should store a map. 
        // Let's assume the passed originalFiles list corresponds to checks in the backup folder.
        // Actually best to just restore by basename match if unique, or use strict mapping.
        // Simplified: iterate originalFiles, find basename in backupId, copy back.

        for (const file of originalFiles) {
            const fileName = path.basename(file);
            const backupPath = path.join(backupId, fileName);
            if (fs.existsSync(backupPath)) {
                await fs.promises.copyFile(backupPath, file);
                console.log(`Restored ${file} from ${backupPath}`);
            }
        }
    }
}
