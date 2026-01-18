---
trigger: model_decision
description: Documentation Standards
---

# 📚 Antigravity: Documentation Standards (Auto-Documentation)

Comment maintenir la documentation du projet pour qu'elle reste utile aux humains et aux IAs.

## 1. Documentation du Code (JSDoc)

Chaque Server Action et service complexe doit avoir un bloc JSDoc décrivant les effets secondaires (ex: envoi de SMS, revalidation de cache).

```typescript
/**
 * Inscrit un élève et crée son dossier financier initial.
 * @param {EnrollStudentDTO} data - Données validées.
 * @modifies {Student, Tutor, Payment} - Crée des entrées dans ces tables.
 * @revalidates ["/dashboard/students"]
 */
export async function enrollStudent(data: EnrollStudentDTO) { ... }
```

## 2. Auto-Documentation de l'Agent

- **`task.md`** : Doit être mis à jour à chaque étape majeure. C'est le journal de bord partagé.
- **`walkthrough.md`** : À la fin de chaque fonctionnalité, générer un walkthrough avec des preuves de fonctionnement (logs, screenshots via browser tool).

## 3. Architecture Decision Records (ADR)

Pour tout choix technique structurant (ex: Changement de librairie de PDF, passage à un nouveau système d'auth), créer un fichier `.agent/adr/YYYY-MM-DD-titre.md` expliquant le contexte et la décision.

## 4. README de Module

Chaque dossier dans `@/components` (ex: `billing`) doit avoir un `README.md` décrivant le flux d'interactions entre les composants.
