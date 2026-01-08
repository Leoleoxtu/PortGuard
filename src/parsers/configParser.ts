import * as fs from 'fs';
import { Service } from '../models/inventory';

const LISTEN_REGEX = /\.listen\(\s*(\d+)/g;
const GENERIC_PORT_ASSIGNMENT = /(?:const|let|var)\s+\w+\s*=\s*(\d{4,5});/g;

export class ConfigParser {
    async parsePackageJson(filePath: string): Promise<Service[]> {
        // Implement parsing scripts for PORT=xxxx
        const services: Service[] = [];
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            const pkg = JSON.parse(content);
            if (pkg.scripts) {
                for (const [scriptName, scriptCmd] of Object.entries(pkg.scripts)) {
                    const cmd = scriptCmd as string;
                    const portMatch = /PORT=(\d+)/.exec(cmd);
                    if (portMatch) {
                        services.push({
                            name: `npm script: ${scriptName}`,
                            type: 'api',
                            port: parseInt(portMatch[1], 10),
                            sourceFile: filePath,
                            description: `Port defined in npm script '${scriptName}'`
                        });
                    }
                }
            }
        } catch (error) {
            console.error(`Error parsing package.json ${filePath}:`, error);
        }
        return services;
    }

    async parseGenericFile(filePath: string): Promise<Service[]> {
        // Scan for .listen(port) or variable assignments that look like ports
        const services: Service[] = [];
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');

            let match;
            while ((match = LISTEN_REGEX.exec(content)) !== null) {
                services.push({
                    name: 'App Server',
                    type: 'api',
                    port: parseInt(match[1], 10),
                    sourceFile: filePath,
                    line: content.substring(0, match.index).split('\n').length,
                    rawContent: match[0],
                    description: `Code: .listen(${match[1]})`
                });
            }

            // Reset regex or create new loop for simple assignments if we want to be more aggressive
            // For now, let's keep it simple to avoid false positives.
        } catch (error) {
            console.error(`Error parsing generic file ${filePath}:`, error);
        }
        return services;
    }
}
