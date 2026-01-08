# 🛠️ PortGuard Pro - Technical Documentation

Welcome to the technical documentation for **PortGuard Pro**. This document provides an overview of the project's architecture, build process, and guidance for developers who want to modify or contribute to the extension.

## 🏗️ Project Architecture

PortGuard Pro follows a hybrid architecture combining a TypeScript-based VS Code extension with a high-performance native core written in Rust.

### 1. VS Code Extension (TypeScript)
Located in the `src/` directory, this handles:
- **VS Code Integration**: Command registration, sidebar views, status bar items.
- **File Parsing**: Parsers for JSON, YAML, and Docker configurations (`src/parsers/`).
- **UI/UX**: Decorations, Code Lens, and diagnostic reporting.
- **Service Layer**: Orchestrates scanning logic and configuration management.

### 2. Native Core (Rust)
Located in the `native/` directory, the core provides:
- **Cryptographic Operations**: Secure seed generation and hashing.
- **Scanning Logic**: High-performance port scanning and risk assessment.
- **Communication**: Inter-process communication (IPC) with the TypeScript extension via standard I/O.

## 🚀 Building the Project

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [Rust](https://rustup.rs/) (latest stable)
- [Visual Studio Code](https://code.visualstudio.com/)

### Compilation Steps

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/portguard/portguard-pro.git
    cd portguard-pro
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Build the Native Core**:
    ```bash
    cd native
    cargo build --release
    cd ..
    ```

4.  **Compile the TypeScript Extension**:
    ```bash
    npm run compile
    ```

5.  **Package the Extension (Optional)**:
    ```bash
    npx vsce package
    ```

## 🛠️ Modifying the Extension

### Adding a New Parser
To support a new configuration format:
1. Create a new class in `src/parsers/` that implements the scanning logic for that format.
2. Register the parser in `src/scanner.ts`.

### Modifying the Native Core
The communication between TS and Rust is handled via `src/services/rustAdapter.ts`. If you modify the command structure in `native/src/main.rs`, ensure you update the adapter accordingly.

### Security Constants
Commonly audited ports and CVE data are located in `src/data/cve.json`. You can update this file to include new security risks or recognized services.

## 🧪 Testing

To run the test suite:
```bash
npm test
```
This will launch a VS Code instance with the extension enabled and execute the integration tests.

## 🛡️ Security Considerations

PortGuard Pro is designed to enhance security, but it is not a replacement for a full network security audit. Always verify the suggested fixes before applying them to production environments.
