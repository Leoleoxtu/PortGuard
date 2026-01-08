import * as vscode from 'vscode';
import { Scanner } from './scanner';
import { Fixer } from './services/fixer';
import { ConfigManager } from './services/configManager';
import { Reporter } from './services/reporter';
import { AuditLogger } from './services/auditLogger';
import { RiskProvider } from './views/riskProvider';
import { Decorator } from './views/decorator';
import { CodeLensProvider } from './views/codeLensProvider';
export function activate(context: vscode.ExtensionContext) {
    console.log('PortGuard Pro is now active!');

    // Initialize services first
    const scanner = new Scanner();
    const fixer = new Fixer(context);
    const configManager = new ConfigManager();
    const auditLogger = new AuditLogger(context);
    const reporter = new Reporter();

    // Views and Providers
    const riskProvider = new RiskProvider();
    vscode.window.registerTreeDataProvider('portguard.risks', riskProvider);

    const decorator = new Decorator(context);

    const codeLensProvider = new CodeLensProvider();
    context.subscriptions.push(vscode.languages.registerCodeLensProvider({ scheme: 'file' }, codeLensProvider));

    // Helper: Status Bar Update
    function updateStatusBar(services: any[]) {
        const critical = services.filter(s => s.riskLevel === 'Critical').length;
        const moderate = services.filter(s => s.riskLevel === 'Moderate').length;

        if (critical > 0) {
            myStatusBarItem.text = '$(error) PortGuard';
            myStatusBarItem.color = new vscode.ThemeColor('errorForeground');
            myStatusBarItem.tooltip = `Detected ${critical} Critical and ${moderate} Moderate risks.`;
        } else if (moderate > 0) {
            myStatusBarItem.text = '$(alert) PortGuard';
            myStatusBarItem.color = new vscode.ThemeColor('charts.orange'); // Approximate yellow/orange
            myStatusBarItem.tooltip = `Detected ${moderate} Moderate risks.`;
        } else {
            myStatusBarItem.text = '$(check) PortGuard';
            myStatusBarItem.color = undefined; // Default
            myStatusBarItem.tooltip = 'PortGuard: No risks detected.';
        }
    }

    // Register Main Menu Command FIRST (before creating status bar item)
    const menuDisposable = vscode.commands.registerCommand('portguard.mainMenu', async () => {
        const quickPick = vscode.window.createQuickPick<vscode.QuickPickItem & { command?: string }>();
        
        quickPick.items = [
            {
                label: '$(search) Scan Ports',
                description: 'Detect risky ports in your workspace',
                command: 'portguard.scan'
            },
            {
                label: '$(shield) Apply Fixes',
                description: 'Preview or apply security fixes automatically',
                command: 'portguard.apply'
            },
            {
                label: '$(graph) Generate Report',
                description: 'Export security report in JSON or Text format',
                command: 'portguard.report'
            }
        ];

        quickPick.title = 'PortGuard Pro';
        quickPick.placeholder = 'Select an action...';
        quickPick.matchOnDescription = true;
        quickPick.matchOnDetail = true;
        quickPick.canSelectMany = false;

        quickPick.onDidChangeSelection(async (selection) => {
            if (selection[0]) {
                const command = (selection[0] as any).command;
                quickPick.hide();
                if (command) {
                    vscode.commands.executeCommand(command);
                }
            }
        });

        quickPick.onDidHide(() => quickPick.dispose());
        quickPick.show();
    });
    context.subscriptions.push(menuDisposable);

    // NOW create Status Bar Item (after command is registered)
    const myStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    myStatusBarItem.command = 'portguard.mainMenu';
    myStatusBarItem.text = '$(shield) PortGuard';
    myStatusBarItem.tooltip = 'PortGuard: Click to open menu (Scan • Apply • Report)';
    myStatusBarItem.show();
    context.subscriptions.push(myStatusBarItem);

    const scanDisposable = vscode.commands.registerCommand('portguard.scan', async () => {
        vscode.window.showInformationMessage('PortGuard: Scanning ports...');
        configManager.reload(); // Refresh config
        const services = await scanner.scanWorkspace();

        // Log action
        auditLogger.logAction('SCAN', { serviceCount: services.length });

        updateStatusBar(services);

        // Update Views
        riskProvider.refresh(services);
        decorator.updateDecorations(vscode.window.activeTextEditor, services);
        codeLensProvider.refresh(services);

        const riskyCount = services.filter(s => s.riskLevel === 'Critical' || s.riskLevel === 'Moderate').length;
        if (riskyCount > 0) {
            const selection = await vscode.window.showWarningMessage(
                `PortGuard: Found ${riskyCount} risky services.`,
                'Actions...',
                'Show Report'
            );

            if (selection === 'Actions...') {
                vscode.commands.executeCommand('portguard.apply');
            } else if (selection === 'Show Report') {
                vscode.commands.executeCommand('portguard.report');
            }
        } else {
            vscode.window.showInformationMessage(`PortGuard Scan Complete: All ${services.length} services look safe.`);
        }
        console.log('PortGuard Inventory:', JSON.stringify(services, null, 2));
    });

    const reportDisposable = vscode.commands.registerCommand('portguard.report', async () => {
        const format = await vscode.window.showQuickPick(['JSON', 'Text'], { placeHolder: 'Select report format' });
        if (format) {
            const services = await scanner.scanWorkspace(); // Re-scan? Or cache? Re-scan ensures freshness.
            const content = reporter.generateReport(services, format === 'JSON' ? 'json' : 'txt');
            const workspaceFolders = vscode.workspace.workspaceFolders;
            if (workspaceFolders) {
                const path = await reporter.saveReport(content, workspaceFolders[0].uri.fsPath, `portguard_report.${format === 'JSON' ? 'json' : 'txt'}`);
                vscode.window.showInformationMessage(`Report saved to ${path}`);
                auditLogger.logAction('GENERATE_REPORT', { format, path });
            }
        }
    });

    const applyDisposable = vscode.commands.registerCommand('portguard.apply', async () => {
        const option = await vscode.window.showQuickPick([
            { label: '👀 Preview Hypothetical Fixes', detail: 'Show what changes would be made without applying them', id: 'preview' },
            { label: '🚀 Apply Fixes (User Level)', detail: 'Ports > 1024 (Recommended)', id: 'user' },
            { label: '🛡️ Apply Fixes (Root Level)', detail: 'Ports < 1024 (Requires privileges)', id: 'root' }
        ], { placeHolder: 'Remediation Options' });

        if (!option) return;

        const services = await scanner.scanWorkspace();

        if (option.id === 'preview') {
            const plan = await fixer.applyFixes(services, { dryRun: true });
            const doc = await vscode.workspace.openTextDocument({ content: "--- PortGuard Hypothetical Fix Report ---\n\n" + plan.join('\n'), language: 'text' });
            vscode.window.showTextDocument(doc);
        } else {
            await fixer.applyFixes(services, { accessLevel: option.id as any });
            // Re-scan to update UI
            vscode.commands.executeCommand('portguard.scan');
        }
    });

    // Fix One Command
    const fixOneDisposable = vscode.commands.registerCommand('portguard.fixOne', async (service: any) => {
        if (service) {
            const singleServiceList = [service];
            await fixer.applyFixes(singleServiceList);
            // Re-scan to update UI
            vscode.commands.executeCommand('portguard.scan');
        }
    });

    // Updates decorations on editor change
    vscode.window.onDidChangeActiveTextEditor(editor => {
        if (editor) {
            decorator.updateDecorations(editor, riskProvider.getServices());
        }
    }, null, context.subscriptions);

    context.subscriptions.push(scanDisposable);
    context.subscriptions.push(applyDisposable);
    context.subscriptions.push(reportDisposable);
    context.subscriptions.push(fixOneDisposable);
}

export function deactivate() { }
