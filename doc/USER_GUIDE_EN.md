# 🛡️ PortGuard Pro - User Guide

This guide explains how to use the **PortGuard Pro** extension for your local projects.

## 1. Installation

### From .vsix File (Local)
1.  Obtain the generated `portguard-pro-0.0.1.vsix` file.
2.  Open VS Code.
3.  Go to the **Extensions** tab (`Ctrl+Shift+X`).
4.  Click on the **...** at the top of the Extensions panel > **Install from VSIX...**.
5.  Select the `.vsix` file.

---

## 2. Configuration (`.portguardrc`)

Create a `.portguardrc` file at the root of your project:

```json
{
  "safePorts": [443, 80],
  "exclude": ["node_modules", "dist", "test"],
  "defaultSecurityLevel": "high"
}
```

---

## 3. Usage

### A. Scanning
*   Click on **PortGuard** in the status bar > **Scan Ports**.
*   Or via the command `PortGuard: Scan Ports`.

### B. Visualization
*   **Sidebar**: Shield icon on the left to see the list of risks.
*   **Editor**: Risky ports are highlighted in Red/Orange.

### C. Fixing Ports
To replace a dangerous port with a secure one:
*   **Via the Palette or Status Bar**: Choose **Apply Fixes**. A menu of options will appear:
    *   **👀 Preview Hypothetical Fixes**: Displays a report of planned changes (Old -> New) without modifying your files. Perfect for verification before acting.
    *   **🚀 Apply Fixes (User Level)**: Generates ports between 20000 and 65000 (recommended for most apps).
    *   **🛡️ Apply Fixes (Root Level)**: Generates privileged ports (<1024). Useful for certain system services.
*   **Quick Method (Code Lens)**: In the editor, just above the port line, click on the **"Fix Port"** link.
*   *Note: A backup is automatically created in `.portguard_backup/` before any real modification.*

### D. Extended YAML Scan
PortGuard now scans **all** `.yaml` and `.yml` files in your project, not just those named `docker-compose`. If a YAML file contains K8s or Docker port definitions, they will be detected automatically.

### E. Reporting
*   Status Bar > **Generate Report** (JSON/Text).
