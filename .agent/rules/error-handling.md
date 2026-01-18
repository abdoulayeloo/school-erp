---
description: Utiliser pour standardiser les retours d'actions et la gestion des exceptions UI.
---

# 🛡️ Gestion des Erreurs & Retours

Standardisation de la communication entre le Serveur et l'UI.

## 1. Pattern `SafeResult`

Toute Server Action doit retourner un objet suivant cette interface :

```typescript
type SafeResult<T> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string; code?: string; issues?: z.ZodIssue[] };
```

## 2. Erreurs Métier vs Erreurs Techniques

- **Erreur Métier** (ex: "Solde insuffisant", "Élève déjà inscrit") : Doit être retournée via `{ success: false, error: "..." }` avec un message compréhensible par l'utilisateur (en Français).
- **Erreur Technique** (ex: "DB Connection Timeout") : Ne jamais exposer le message technique brut. Utiliser un message générique : "Une erreur technique est survenue. Veuillez contacter le support."

## 3. Validation Zod

- Les erreurs de validation doivent être extraites et passées au composant `Form` pour un affichage sous les champs (`FormMessage`).

## 4. Toasts vs Alertes

- **Toasts (Sonner)** : Pour les confirmations rapides ("Enregistré") ou erreurs non-bloquantes.
- **Alertes (Dialog/Banner)** : Pour les erreurs critiques ou les actions nécessitant une attention immédiate (ex: "Le paiement a échoué car la caisse est fermée").
