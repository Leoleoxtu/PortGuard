import * as fs from 'fs';
import * as yaml from 'js-yaml';
import { Service } from '../models/inventory';

export class K8sParser {
    async parseK8sManifest(filePath: string): Promise<Service[]> {
        const services: Service[] = [];
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            // Support multiple documents in one yaml file
            const docs = yaml.loadAll(content) as any[];

            for (const doc of docs) {
                if (!doc) continue;

                const kind = doc.kind;
                const metadataName = doc.metadata?.name || 'unknown-k8s-resource';

                // Service resource
                if (kind === 'Service' && doc.spec?.ports) {
                    for (const portSpec of doc.spec.ports) {
                        if (portSpec.port) {
                            services.push({
                                name: metadataName,
                                type: 'other', // Could infer from selector/labels
                                port: portSpec.port,
                                sourceFile: filePath,
                                description: `K8s Service: ${metadataName} (port: ${portSpec.port})`
                            });
                        }
                        if (portSpec.nodePort) {
                            services.push({
                                name: metadataName,
                                type: 'other',
                                port: portSpec.nodePort,
                                sourceFile: filePath,
                                description: `K8s Service: ${metadataName} (nodePort: ${portSpec.nodePort})`
                            });
                        }
                    }
                }

                // Deployment/Pod resource
                if ((kind === 'Deployment' || kind === 'Pod' || kind === 'StatefulSet') && doc.spec?.template?.spec?.containers) {
                    for (const container of doc.spec.template.spec.containers) {
                        if (container.ports) {
                            for (const portSpec of container.ports) {
                                if (portSpec.containerPort) {
                                    services.push({
                                        name: container.name || metadataName,
                                        type: 'other',
                                        port: portSpec.containerPort,
                                        sourceFile: filePath,
                                        description: `K8s ${kind} Container: ${container.name} (containerPort: ${portSpec.containerPort})`
                                    });
                                }
                            }
                        }
                    }
                }
            }
        } catch (error) {
            console.error(`Error parsing K8s manifest ${filePath}:`, error);
        }
        return services;
    }
}
