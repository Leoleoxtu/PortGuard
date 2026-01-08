import { Service } from '../models/inventory';
import * as cveData from '../data/cve.json';

const STANDARD_PORTS = [
    5432, // Postgres
    3306, // MySQL
    6379, // Redis
    27017, // MongoDB
    80,   // HTTP
    443,  // HTTPS
    8080, // HTTP Alt
    22    // SSH
];

export class RiskEngine {
    // Basic types for the CVE data structure
    private cveMap: Record<string, string[]> = cveData;

    assessRisk(service: Service, context: 'dev' | 'prod' | 'finance' = 'dev'): void {
        let score = 0;

        // 1. Port Range Analysis
        if (service.port < 1024) {
            score += 50;
        }

        // 2. Standard Service Ports
        if (STANDARD_PORTS.includes(service.port)) {
            score += 40;
        }

        // 3. Vulnerability Lookup
        const portStr = service.port.toString();
        const vulnerabilities = this.cveMap[portStr] || [];
        service.vulnerabilities = vulnerabilities;

        if (vulnerabilities.length > 0) {
            score += (vulnerabilities.length * 20);
        }

        // 4. Context Multiplier
        let multiplier = 1;
        if (context === 'finance') {
            multiplier = 3;
        } else if (context === 'prod') {
            multiplier = 2;
        }

        score = score * multiplier;

        // Cap at 100
        if (score > 100) {
            score = 100;
        }

        service.riskScore = score;

        // Determine Level
        if (score <= 30) {
            service.riskLevel = 'Safe';
        } else if (score <= 70) {
            service.riskLevel = 'Moderate';
        } else {
            service.riskLevel = 'Critical';
        }
    }

    checkCompliance(service: Service, context: 'dev' | 'prod' | 'finance'): string[] {
        const violations: string[] = [];
        // 8.3 Respect des régulations
        if (context === 'finance') {
            const unencryptedPorts = [80, 8080, 21, 23]; // HTTP, FTP, Telnet
            if (unencryptedPorts.includes(service.port)) {
                violations.push('Non-compliant: Unencrypted traffic in Finance context');
            }
        }
        return violations;
    }
}
