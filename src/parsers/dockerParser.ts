import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import * as yaml from 'js-yaml';
import { Inventory, Service } from '../models/inventory';

// Regular expressions to find ports in Dockerfiles
const EXPOSE_REGEX = /EXPOSE\s+(\d+)/g;

export class DockerParser {
    async parseDockerCompose(filePath: string): Promise<Service[]> {
        const services: Service[] = [];
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            const doc = yaml.load(content) as any;

            if (doc && doc.services) {
                for (const [serviceName, serviceConfig] of Object.entries(doc.services) as [string, any][]) {
                    if (serviceConfig.ports) {
                        for (const portMapping of serviceConfig.ports) {
                            // Handle "80:80" or just "80" string format, or number
                            let portStr = portMapping.toString();
                            if (portStr.includes(':')) {
                                portStr = portStr.split(':')[0]; // Host port
                            }

                            const port = parseInt(portStr, 10);
                            if (!isNaN(port)) {
                                services.push({
                                    name: serviceName,
                                    type: this.guessServiceType(serviceName, serviceConfig.image),
                                    port: port,
                                    sourceFile: filePath,
                                    description: `Docker Compose service: ${serviceName}`
                                });
                            }
                        }
                    }
                }
            }
        } catch (error) {
            console.error(`Error parsing docker-compose file ${filePath}:`, error);
        }
        return services;
    }

    async parseDockerfile(filePath: string): Promise<Service[]> {
        const services: Service[] = [];
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            let match;
            while ((match = EXPOSE_REGEX.exec(content)) !== null) {
                const port = parseInt(match[1], 10);
                if (!isNaN(port)) {
                    services.push({
                        name: path.basename(path.dirname(filePath)) || 'Dockerfile Service',
                        type: 'other', // Hard to guess without context
                        port: port,
                        sourceFile: filePath,
                        line: content.substring(0, match.index).split('\n').length,
                        rawContent: match[0],
                        description: 'Dockerfile EXPOSE instruction'
                    });
                }
            }
        } catch (error) {
            console.error(`Error parsing Dockerfile ${filePath}:`, error);
        }
        return services;
    }

    private guessServiceType(name: string, image?: string): 'database' | 'api' | 'cache' | 'other' {
        const lowerName = name.toLowerCase();
        const lowerImage = (image || '').toLowerCase();

        if (lowerName.includes('db') || lowerName.includes('postgres') || lowerName.includes('mysql') || lowerName.includes('mongo') ||
            lowerImage.includes('postgres') || lowerImage.includes('mysql') || lowerImage.includes('mongo')) {
            return 'database';
        }
        if (lowerName.includes('redis') || lowerName.includes('cache') || lowerImage.includes('redis')) {
            return 'cache';
        }
        if (lowerName.includes('api') || lowerName.includes('server') || lowerName.includes('backend') || lowerName.includes('web')) {
            return 'api';
        }
        return 'other';
    }
}
