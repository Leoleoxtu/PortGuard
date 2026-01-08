import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import * as vscode from 'vscode';

export class AuditLogger {
    private logPath: string;
    private readonly ALGORITHM = 'aes-256-cbc';
    private readonly KEY = crypto.scryptSync('portguard-audit-key', 'salt', 32);
    private readonly IV = Buffer.alloc(16, 0); // Fixed IV for simplicity in this demo, SHOULD be random in prod

    constructor(context: vscode.ExtensionContext) {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        const rootPath = workspaceFolders ? workspaceFolders[0].uri.fsPath : context.globalStorageUri.fsPath;
        this.logPath = path.join(rootPath, 'audit_log.enc');
    }

    async logAction(action: string, details: any) {
        const entry = {
            timestamp: new Date().toISOString(),
            action,
            details
        };

        const jsonStr = JSON.stringify(entry);
        const encrypted = this.encrypt(jsonStr);

        // Append line-delimited encrypted entries
        await fs.promises.appendFile(this.logPath, encrypted + '\n', 'utf8');
    }

    private encrypt(text: string): string {
        const cipher = crypto.createCipheriv(this.ALGORITHM, this.KEY, this.IV);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return encrypted;
    }
}
