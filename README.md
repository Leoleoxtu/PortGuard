# 🛡️ PortGuard Pro

**Securely manage and scan network ports in your workspace.**

PortGuard Pro is a VS Code extension designed to identify and mitigate security risks associated with open ports in your development environment. It scans your configuration files (JSON, YAML, Docker) for insecure port exposures and provides automated fixes.

## ✨ Features

- **Port Scanning**: Automatically detects risky ports in Docker Compose, Kubernetes manifests, and other YAML/JSON configurations.
- **Security Audit**: Identifies well-known insecure ports and provides recommendations.
- **Automated Fixes**: Offers one-click fixes to replace dangerous ports with secure alternatives (Randomized High Ports).
- **Native Core**: Powered by a high-performance Rust core for cryptographic operations and scanning.
- **Customizable**: Configure safe ports and exclusion patterns via `.portguardrc`.

## 🚀 Quick Start

1. **Install** the extension from the VS Code Marketplace or via VSIX.
2. **Open a project** containing configuration files (e.g., `docker-compose.yml`, `cve.json`).
3. **Run a scan** via the status bar or the command `PortGuard: Scan Ports`.
4. **View risks** in the dedicated Sidebar or directly in the editor (Gutter icons and decorations).
5. **Apply fixes** using Code Lens actions or the "Apply Fixes" command.

## 📖 Documentation

For detailed guides and technical information, please refer to the [doc/](./doc/) directory:

- [User Guide (EN)](./doc/USER_GUIDE_EN.md): Detailed instructions on how to use PortGuard Pro.
- [Technical Documentation](./doc/DOCUMENTATION.md): Project architecture, build instructions, and contribution guide.
- [Guide d'Utilisation (FR)](./doc/USER_GUIDE.md): Manuel utilisateur en français.

## ⚖️ License

This project is licensed under the terms of the [LICENSE](./LICENSE) file.
