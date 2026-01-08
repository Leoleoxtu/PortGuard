import * as fs from 'fs';
import { Service } from '../models/inventory';

const PORT_VAR_REGEX = /^(?:export\s+)?([A-Z0-9_]*PORT[A-Z0-9_]*)\s*=\s*(\d+)/gm;

export class EnvParser {
    async parseEnvFile(filePath: string): Promise<Service[]> {
        const services: Service[] = [];
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            let match;
            while ((match = PORT_VAR_REGEX.exec(content)) !== null) {
                const varName = match[1];
                const port = parseInt(match[2], 10);
                if (!isNaN(port)) {
                    services.push({
                        name: varName,
                        type: 'other',
                        port: port,
                        sourceFile: filePath,
                        line: content.substring(0, match.index).split('\n').length,
                        rawContent: match[0],
                        description: `Environment variable: ${varName}`
                    });
                }
            }
        } catch (error) {
            console.error(`Error parsing env file ${filePath}:`, error);
        }
        return services;
    }
}
