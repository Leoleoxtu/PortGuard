import * as vscode from 'vscode';
import * as path from 'path';
import { Inventory, Service } from './models/inventory';
import { DockerParser } from './parsers/dockerParser';
import { K8sParser } from './parsers/k8sParser';
import { EnvParser } from './parsers/envParser';
import { ConfigParser } from './parsers/configParser';
import { RiskEngine } from './services/riskEngine';

export class Scanner {
    private inventory: Inventory;
    private dockerParser: DockerParser;
    private k8sParser: K8sParser;
    private envParser: EnvParser;
    private configParser: ConfigParser;
    private riskEngine: RiskEngine;

    constructor() {
        this.inventory = new Inventory();
        this.dockerParser = new DockerParser();
        this.k8sParser = new K8sParser();
        this.envParser = new EnvParser();
        this.configParser = new ConfigParser();
        this.riskEngine = new RiskEngine();
    }

    async scanWorkspace(): Promise<Service[]> {
        this.inventory.clear();
        const files = await vscode.workspace.findFiles('**/*', '**/node_modules/**');

        for (const file of files) {
            const fsPath = file.fsPath;
            const basename = path.basename(fsPath);
            let services: Service[] = [];

            if (basename === 'docker-compose.yml' || basename === 'docker-compose.yaml') {
                services = await this.dockerParser.parseDockerCompose(fsPath);
            } else if (basename === 'Dockerfile') {
                services = await this.dockerParser.parseDockerfile(fsPath);
            } else if (basename.endsWith('.yaml') || basename.endsWith('.yml')) {
                // Check all YAML files for K8s patterns if not already docker-compose
                services = await this.k8sParser.parseK8sManifest(fsPath);
            } else if (basename.startsWith('.env')) {
                services = await this.envParser.parseEnvFile(fsPath);
            } else if (basename === 'package.json') {
                services = await this.configParser.parsePackageJson(fsPath);
            } else if (basename.endsWith('.js') || basename.endsWith('.ts')) {
                services = await this.configParser.parseGenericFile(fsPath);
            }

            for (const service of services) {
                this.riskEngine.assessRisk(service);
                this.inventory.addService(service);
            }
        }

        return this.inventory.getServices();
    }
}
