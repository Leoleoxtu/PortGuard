import * as vscode from 'vscode';
import { Service } from '../models/inventory';

export class CodeLensProvider implements vscode.CodeLensProvider {
    private services: Service[] = [];
    private _onDidChangeCodeLenses: vscode.EventEmitter<void> = new vscode.EventEmitter<void>();
    public readonly onDidChangeCodeLenses: vscode.Event<void> = this._onDidChangeCodeLenses.event;

    refresh(services: Service[]) {
        this.services = services;
        this._onDidChangeCodeLenses.fire();
    }

    provideCodeLenses(document: vscode.TextDocument, token: vscode.CancellationToken): vscode.CodeLens[] {
        const lenses: vscode.CodeLens[] = [];

        for (const service of this.services) {
            if (service.sourceFile === document.fileName && (service.riskLevel === 'Critical' || service.riskLevel === 'Moderate')) {
                const text = document.getText();
                const regEx = new RegExp(`\\b${service.port}\\b`, 'g');
                let match;
                while ((match = regEx.exec(text))) {
                    const startPos = document.positionAt(match.index);
                    const range = new vscode.Range(startPos, document.positionAt(match.index + match[0].length));
                    const command: vscode.Command = {
                        title: `$(wrench) Fix Port (Risk: ${service.riskLevel})`,
                        tooltip: 'Generate secure port',
                        command: 'portguard.fixOne',
                        arguments: [service]
                    };
                    lenses.push(new vscode.CodeLens(range, command));
                }
            }
        }
        return lenses;
    }
}
