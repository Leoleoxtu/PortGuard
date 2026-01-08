export type ServiceType = 'database' | 'api' | 'cache' | 'other';

export interface Service {
    name: string;
    type: ServiceType;
    port: number;
    sourceFile: string;
    line?: number;
    rawContent?: string;
    description?: string;
    riskScore?: number;
    riskLevel?: 'Safe' | 'Moderate' | 'Critical';
    vulnerabilities?: string[];
    accessLevel?: 'user' | 'root';
}

export class Inventory {
    private services: Service[] = [];

    addService(service: Service) {
        this.services.push(service);
    }

    getServices(): Service[] {
        return this.services;
    }

    clear() {
        this.services = [];
    }
}
