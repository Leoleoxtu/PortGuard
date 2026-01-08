import * as vscode from 'vscode';

export class StatusBarMenu {
    private panel: vscode.WebviewPanel | undefined;

    constructor(private context: vscode.ExtensionContext) {}

    show() {
        if (this.panel) {
            this.panel.reveal();
            return;
        }

        // Créer un webview panel léger et flottant
        this.panel = vscode.window.createWebviewPanel(
            'portguardStatusBar',
            'PortGuard',
            {
                viewColumn: vscode.ViewColumn.Beside,
                preserveFocus: true
            },
            {
                enableScripts: true,
                retainContextWhenHidden: true
            }
        );

        this.panel.webview.html = this.getHtml();

        this.panel.webview.onDidReceiveMessage((message) => {
            if (message.command === 'selectOption') {
                vscode.commands.executeCommand(message.value);
                if (this.panel) {
                    this.panel.dispose();
                    this.panel = undefined;
                }
            }
        });

        this.panel.onDidDispose(() => {
            this.panel = undefined;
        });
    }

    private getHtml(): string {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PortGuard</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif;
            background: var(--vscode-editor-background);
            color: var(--vscode-foreground);
            padding: 16px;
            overflow-y: auto;
            overflow-x: hidden;
        }

        .container {
            max-width: 100%;
        }

        .title {
            font-weight: 600;
            font-size: 13px;
            margin-bottom: 12px;
            color: var(--vscode-foreground);
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .menu-items {
            display: flex;
            flex-direction: column;
            gap: 2px;
        }

        .menu-item {
            padding: 10px 12px;
            cursor: pointer;
            display: flex;
            align-items: flex-start;
            gap: 10px;
            border-radius: 4px;
            transition: background-color 0.15s ease-out, color 0.15s ease-out;
            user-select: none;
            border: 1px solid transparent;
        }

        .menu-item:hover {
            background-color: var(--vscode-list-hoverBackground);
            border-color: var(--vscode-focusBorder);
        }

        .menu-item:active {
            background-color: var(--vscode-list-activeSelectionBackground);
            color: var(--vscode-list-activeSelectionForeground);
        }

        .menu-icon {
            font-size: 14px;
            min-width: 18px;
            text-align: center;
            margin-top: 2px;
        }

        .menu-content {
            display: flex;
            flex-direction: column;
            gap: 2px;
            flex: 1;
        }

        .menu-label {
            font-weight: 500;
            font-size: 12px;
            color: var(--vscode-foreground);
        }

        .menu-description {
            font-size: 11px;
            color: var(--vscode-descriptionForeground);
            line-height: 1.3;
        }

        ::-webkit-scrollbar {
            width: 10px;
        }

        ::-webkit-scrollbar-track {
            background: transparent;
        }

        ::-webkit-scrollbar-thumb {
            background: var(--vscode-scrollbarSlider-background);
            border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
            background: var(--vscode-scrollbarSlider-hoverBackground);
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="title">PortGuard Pro</div>
        <div class="menu-items">
            <div class="menu-item" data-command="portguard.scan">
                <div class="menu-icon">$(search)</div>
                <div class="menu-content">
                    <div class="menu-label">Scan Ports</div>
                    <div class="menu-description">Detect risky ports</div>
                </div>
            </div>
            <div class="menu-item" data-command="portguard.apply">
                <div class="menu-icon">$(shield)</div>
                <div class="menu-content">
                    <div class="menu-label">Apply Fixes</div>
                    <div class="menu-description">Preview or apply</div>
                </div>
            </div>
            <div class="menu-item" data-command="portguard.report">
                <div class="menu-icon">$(graph)</div>
                <div class="menu-content">
                    <div class="menu-label">Generate Report</div>
                    <div class="menu-description">Export report</div>
                </div>
            </div>
        </div>
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', () => {
                const command = item.getAttribute('data-command');
                vscode.postMessage({
                    command: 'selectOption',
                    value: command
                });
            });
        });
    </script>
</body>
</html>`;
    }
}


