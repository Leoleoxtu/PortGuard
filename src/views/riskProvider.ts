import * as vscode from 'vscode';
import { Service } from '../models/inventory';

export class RiskProvider implements vscode.TreeDataProvider<ServiceItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<ServiceItem | undefined | null | void> = new vscode.EventEmitter<ServiceItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<ServiceItem | undefined | null | void> = this._onDidChangeTreeData.event;

    private services: Service[] = [];

    constructor() { }

    getServices(): Service[] {
        return this.services;
    }

    refresh(services: Service[]): void {
        this.services = services;
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: ServiceItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: ServiceItem): Thenable<ServiceItem[]> {
        if (element) {
            return Promise.resolve([]); // No nesting for now, flat list
        }

        // Sort by Risk Level
        const sorted = [...this.services].sort((a, b) => (b.riskScore || 0) - (a.riskScore || 0));

        return Promise.resolve(sorted.map(s => {
            const label = `${s.name} (${s.port})`;
            const collapsibleState = vscode.TreeItemCollapsibleState.None;
            return new ServiceItem(label, s.riskLevel || 'Safe', s, collapsibleState);
        }));
    }
}

class ServiceItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        private riskLevel: string,
        public readonly service: Service,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState
    ) {
        super(label, collapsibleState);

        this.tooltip = `${this.label} - ${this.riskLevel}`;
        this.description = this.service.sourceFile.split('/').pop(); // Show filename

        if (this.riskLevel === 'Critical') {
            this.iconPath = new vscode.ThemeIcon('error', new vscode.ThemeColor('errorForeground'));
        } else if (this.riskLevel === 'Moderate') {
            this.iconPath = new vscode.ThemeIcon('alert', new vscode.ThemeColor('charts.orange'));
        } else {
            this.iconPath = new vscode.ThemeIcon('check', new vscode.ThemeColor('testing.iconPassed'));
        }

        this.command = {
            command: 'vscode.open',
            title: 'Open File',
            arguments: [vscode.Uri.file(this.service.sourceFile), { selection: new vscode.Range(0, 0, 0, 0) }] // Ideally, parse line number for range
        };
    }
}
