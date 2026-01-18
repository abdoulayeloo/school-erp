---
trigger: model_decision
description: Utiliser pour tout code technique. Impose Next.js App Router, Server Actions, Zod, TypeScript strict et l'architecture "Service Layer" obligatoire.
---

# 🏗️ Stack & Architecture Fondamentale

Ce document définit les fondations techniques obligatoires. Tout code généré doit respecter ces contraintes pour garantir la maintenabilité.

## 1. Core Stack (Next.js 16+ Turbopack)

- **Framework** : Next.js App Router. Le dossier `pages/` est strictement interdit.
- **Langage** : TypeScript (Strict Mode). `any` est proscrit. Préférer les `unknown` ou interfaces précises.
- **Base de Données** : PostgreSQL via Supabase.
- **ORM** : Prisma. Source de vérité unique pour le schéma.

## 2. Architecture en Couches (Mandatoire)

Pour éviter la "Fat Action" (logique métier dans l'UI), respecter ce flux :

1. **Server Action (`@/actions`)** : Douane. Valide l'Auth, les inputs Zod, et appelle les services.
2. **Service Layer (`@/lib/services`)** : Chef d'orchestre. Gère l'orchestration des données et les droits métier.
3. **Logic Layer (`@/lib/logic`)** : (Pour le complexe) Fonctions pures de calcul (ex: Calcul de moyenne, calcul de restes à payer).

## 3. Transactions Prisma

- Toute opération touchant plus d'un modèle (ex: Créer un élève + Créer son tuteur) DOIT utiliser `$transaction` pour garantir l'atomicité.

## 4. Communication Client-Serveur

- **Data Fetching** : Server Components par défaut. React Query admis pour le client interactif (ex: recherche en temps réel).
- **Mutations** : Server Actions exclusivement. Utiliser le pattern `SafeResult` `{ success: boolean, data?: T, error?: string }`.

## 5. État & Performance

- **Source de Vérité** : L'URL est la source de vérité pour les filtres, la pagination et les tris.
- **Optimisation** : Utiliser `useTransition` pour les boutons de soumission pour éviter les blocages UI.
