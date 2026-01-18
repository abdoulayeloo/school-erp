---
description: Processus de résolution de bug pour garantir la non-régression.
---

# 🐞 Workflow : Correction de Bugs

## 1. Reproduction

- Identifier les étapes exactes pour reproduire le bug.
- Créer un cas de test ou un log spécifique.

## 2. Analyse Multi-Tenant

- Vérifier si le bug affecte toutes les écoles ou une seule configuration spécifique.
- Vérifier les logs Supabase si pertinent.

## 3. Correction

- Appliquer le correctif dans la couche la plus basse possible (Service de préférence, pas UI).
- S'assurer que le correctif respecte les règles `security-compliance` et `financial-logic`.

## 4. Vérification

- Valider le build (`npm run build`).
- Vérifier les effets de bord (Ex: Un correctif sur les prix ne doit pas casser les anciens reçus).
