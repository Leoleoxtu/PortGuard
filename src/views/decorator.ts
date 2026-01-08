import * as vscode from 'vscode';
import { Service } from '../models/inventory';

export class Decorator {
    private criticalDecorationType: vscode.TextEditorDecorationType;
    private moderateDecorationType: vscode.TextEditorDecorationType;

    constructor(context: vscode.ExtensionContext) {
        this.criticalDecorationType = vscode.window.createTextEditorDecorationType({
            backgroundColor: 'rgba(255,0,0,0.3)',
            overviewRulerColor: 'red',
            overviewRulerLane: vscode.OverviewRulerLane.Right,
            after: { contentText: ' ⚠️ Critical Risk', color: 'red' }
        });

        this.moderateDecorationType = vscode.window.createTextEditorDecorationType({
            backgroundColor: 'rgba(255,165,0,0.3)',
            overviewRulerColor: 'orange',
            overviewRulerLane: vscode.OverviewRulerLane.Right,
            after: { contentText: ' ⚠️ Moderate Risk', color: 'orange' }
        });

        context.subscriptions.push(this.criticalDecorationType);
        context.subscriptions.push(this.moderateDecorationType); // Fix: was using same type twice
    }

    updateDecorations(activeEditor: vscode.TextEditor | undefined, services: Service[]) {
        if (!activeEditor) {
            return;
        }

        const criticalOptions: vscode.DecorationOptions[] = [];
        const moderateOptions: vscode.DecorationOptions[] = [];

        for (const service of services) {
            if (service.sourceFile === activeEditor.document.fileName) {
                // We need range. If we parsed it, great. If not, simple regex search as fallback.
                const text = activeEditor.document.getText();
                // Safe(r) regex for port number. Note: multiple same ports in same file handled naively here
                const regEx = new RegExp(`\\b${service.port}\\b`, 'g');
                let match;
                while ((match = regEx.exec(text))) {
                    const startPos = activeEditor.document.positionAt(match.index);
                    const endPos = activeEditor.document.positionAt(match.index + match[0].length);
                    const decoration = { range: new vscode.Range(startPos, endPos), hoverMessage: `Risk Score: ${service.riskScore}` };

                    if (service.riskLevel === 'Critical') {
                        criticalOptions.push(decoration);
                    } else if (service.riskLevel === 'Moderate') {
                        moderateOptions.push(decoration);
                    }
                }
            }
        }

        activeEditor.setDecorations(this.criticalDecorationType, criticalOptions);
        activeEditor.setDecorations(this.moderateDecorationType, moderateOptions);
    }
}
