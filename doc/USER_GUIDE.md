# 🛡️ PortGuard Pro - Guide d'Utilisation

Ce guide vous explique comment utiliser l'extension **PortGuard Pro** pour vos projets locaux.

## 1. Installation

### Depuis le fichier .vsix (Local)
1.  Récupérez le fichier `portguard-pro-0.0.1.vsix` généré.
2.  Ouvrez VS Code.
3.  Allez dans l'onglet **Extensions** (`Ctrl+Shift+X`).
4.  Cliquez sur les **...** en haut du panneau Extensions > **Install from VSIX...**.
5.  Sélectionnez le fichier `.vsix`.

---

## 2. Configuration (`.portguardrc`)

Créez un fichier `.portguardrc` à la racine de votre projet :

```json
{
  "safePorts": [443, 80],
  "exclude": ["node_modules", "dist", "test"],
  "defaultSecurityLevel": "high"
}
```

---

## 3. Utilisation

### A. Scanner
*   Cliquez sur **PortGuard** dans la barre d'état > **Scan Ports**.
*   Ou via la commande `PortGuard: Scan Ports`.

### B. Visualiser
*   **Sidebar** : Icône Bouclier à gauche pour voir la liste des risques.
*   **Éditeur** : Les ports risqués sont surlignés en Rouge/Orange.

### C. Corriger les Ports (Fix)
Pour remplacer un port dangereux par un port sécurisé :
*   **Via la Palette ou Barre d'État** : Choisissez **Apply Fixes**. Un menu d'options apparaîtra :
    *   **👀 Preview Hypothetical Fixes** : Affiche un rapport des changements prévus (Old -> New) sans modifier vos fichiers. Parfait pour vérifier avant d'agir.
    *   **🚀 Apply Fixes (User Level)** : Génère des ports entre 20000 et 65000 (recommandé pour la plupart des apps).
    *   **🛡️ Apply Fixes (Root Level)** : Génère des ports privilégiés (<1024). Utile pour certains services système.
*   **Méthode Rapide (Code Lens)** : Dans l'éditeur, juste au-dessus de la ligne du port, cliquez sur le petit lien **"Fix Port"**.
*   *Note : Une sauvegarde est créée automatiquement dans `.portguard_backup/` avant toute modification réelle.*

### D. Scan YAML Étendu
PortGuard scanne désormais **tous** les fichiers `.yaml` et `.yml` de votre projet, pas seulement ceux nommés `docker-compose`. Si un fichier YAML contient des définitions de ports K8s ou Docker, ils seront détectés automatiquement.

### E. Rapport
*   Barre d'état > **Generate Report** (JSON/Text).
