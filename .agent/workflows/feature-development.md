---
description: Guide séquentiel pour créer une nouvelle fonctionnalité (Entités -> Services -> UI).
---

# 🚀 Workflow : Développement de Fonctionnalité

Ce processus garantit que chaque fonctionnalité suit l'architecture multi-tenant et les standards de qualité.

## Phase 1 : Data & Schema (ARCHITECT)

1. **Modelage** : Modifier `prisma/schema.prisma`.
   - **Règle d'Or** : Toujours ajouter `schoolId String`.
   - **Validation** : `npx prisma format`.
2. **Sync** : `npx prisma db push` puis `npx prisma generate`.
3. **Seed** : Si nécessaire, ajouter des données de test dans `prisma/seed.ts`.

## Phase 2 : Logique & Services (ENGINEER)

1. **Service Layer** : Créer `@/lib/services/[feature].ts`.
   - Inclure systématiquement le `schoolId` en paramètre.
   - Utiliser des calculs d'entiers pour les montants (Rule: financial-logic).
2. **Server Actions** : Créer `@/actions/[feature].ts`.
   - Valider l'Auth (`auth()`).
   - Valider les inputs avec Zod.
   - Retourner un `SafeResult` (Rule: error-handling).
   - Revalider les chemins (`revalidatePath`).

## Phase 3 : Interface Premium (BUILDER)

1. **Composants UI** : Créer dans `@/components/[feature]/`.
   - Utiliser `shadcn/ui` exclusivement.
   - Implémenter les **Skeletons** pour le chargement.
   - Gérer les **Empty States** (Rule: styles-design).
2. **Forms** : Use `react-hook-form` + `zodResolver`.
   - Afficher les erreurs sous chaque champ.
   - Utiliser `sonner` pour le feedback de succès.

## Phase 4 : QA & Localisation (AUDITOR)

1. **Multi-tenancy** : Tester avec deux sessions différentes (École A ne voit pas École B).
2. **Mobile** : Vérifier sur simulateur (Largeur 360px).
3. **Formats** : Vérifier Dates (DD/MM) et Monnaies (Space separator).
