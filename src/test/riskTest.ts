import { RiskEngine } from '../services/riskEngine';
import { Service } from '../models/inventory';

const engine = new RiskEngine();

const services: Service[] = [
    { name: 'Postgres', type: 'database', port: 5432, sourceFile: 'local', riskScore: 0 },
    { name: 'Redis', type: 'cache', port: 6379, sourceFile: 'local', riskScore: 0 },
    { name: 'Custom App', type: 'api', port: 8080, sourceFile: 'local', riskScore: 0 },
    { name: 'System Service', type: 'other', port: 22, sourceFile: 'local', riskScore: 0 }
];

console.log('--- Testing Risk Engine ---');
services.forEach(s => {
    engine.assessRisk(s, 'dev');
    console.log(`Service: ${s.name}, Port: ${s.port}, Score: ${s.riskScore}, Level: ${s.riskLevel}, Vulnerabilities: ${s.vulnerabilities?.length}`);
});

console.log('\n--- Testing Context Multiplier (Finance) ---');
const financeService: Service = { name: 'Finance DB', type: 'database', port: 5432, sourceFile: 'local', riskScore: 0 };
engine.assessRisk(financeService, 'finance');
console.log(`Service: ${financeService.name}, Port: ${financeService.port}, Score: ${financeService.riskScore}, Level: ${financeService.riskLevel}`);
