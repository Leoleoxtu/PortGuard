import * as fs from 'fs';
import * as path from 'path';
import { Service } from '../models/inventory';

export class Reporter {
    generateReport(services: Service[], format: 'json' | 'txt' = 'json'): string {
        if (format === 'json') {
            return JSON.stringify(services, null, 2);
        } else {
            let output = 'PortGuard Pro Security Report\n';
            output += '=============================\n\n';

            services.forEach(s => {
                output += `Service: ${s.name}\n`;
                output += `  Type: ${s.type}\n`;
                output += `  Port: ${s.port}\n`;
                output += `  File: ${s.sourceFile}\n`;
                output += `  Risk Level: ${s.riskLevel} (Score: ${s.riskScore})\n`;
                if (s.vulnerabilities && s.vulnerabilities.length > 0) {
                    output += `  Vulnerabilities: ${s.vulnerabilities.join(', ')}\n`;
                }
                output += '\n';
            });
            return output;
        }
    }

    async saveReport(content: string, directory: string, filename: string): Promise<string> {
        const fullPath = path.join(directory, filename);
        await fs.promises.writeFile(fullPath, content, 'utf8');
        return fullPath;
    }
}
