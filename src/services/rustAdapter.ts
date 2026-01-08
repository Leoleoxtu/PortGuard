import * as cp from 'child_process';
import * as path from 'path';
import * as vscode from 'vscode';

export class RustAdapter {
    private child: cp.ChildProcess | undefined;
    private extensionPath: string;

    constructor(context: vscode.ExtensionContext) {
        this.extensionPath = context.extensionPath;
        this.spawnProcess();
    }

    private spawnProcess() {
        const binaryPath = path.join(this.extensionPath, 'native', 'target', 'release', 'portguard_core');
        this.child = cp.spawn(binaryPath);

        this.child.stderr?.on('data', (data) => {
            console.error(`Rust Error: ${data}`);
        });

        this.child.on('exit', (code) => {
            console.log(`Rust process exited with code ${code}`);
            this.child = undefined;
        });
    }

    async generatePort(seed: string, min: number = 20000, max: number = 65000): Promise<number> {
        return this.sendRequest('generate', { seed, min, max }).then(data => data.port);
    }

    // We can also expose scan if needed later via this adapter
    async scanPorts(ports: number[]): Promise<any> {
        return this.sendRequest('scan', { ports });
    }

    private sendRequest(command: string, payload: any): Promise<any> {
        return new Promise((resolve, reject) => {
            if (!this.child || this.child.killed) {
                this.spawnProcess();
            }

            if (!this.child || !this.child.stdin || !this.child.stdout) {
                return reject(new Error('Rust process not available'));
            }

            const request = { command, payload };
            const jsonStr = JSON.stringify(request);

            const listener = (data: Buffer) => {
                const lines = data.toString().split('\n');
                for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                        const response = JSON.parse(line);
                        // In a real generic async IPC, we'd need correlation IDs.
                        // For this simple task where we await one by one, we can just take the next response.
                        // However, strictly speaking, this listener will catch all output. 
                        // Simplified: ONE request at a time.
                        this.child?.stdout?.removeListener('data', listener);
                        if (response.status === 'ok') {
                            resolve(response.data);
                        } else {
                            reject(new Error(response.data));
                        }
                        return; // Done
                    } catch (e) {
                        // partial line or junk?
                    }
                }
            };

            this.child.stdout.on('data', listener);
            this.child.stdin.write(jsonStr + '\n');
        });
    }

    dispose() {
        this.child?.kill();
    }
}
