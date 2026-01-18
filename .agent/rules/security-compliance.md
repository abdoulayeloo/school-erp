---
trigger: model_decision
description: Utiliser pour toute requête DB ou Auth. Impose l'isolation stricte des données (where: { schoolId }) et la protection des données personnelles
---

Ce document définit les règles de sécurité, de confidentialité et d'isolation des données (Multi-tenancy).

## 1. Isolation Multi-Tenant (Zéro Tolérance)

L'application est multi-tenant (une DB, plusieurs écoles). Une erreur de `schoolId` est une faille critique.

- **Filtrage Systématique** :
  - Chaque appel Prisma `find`, `update`, `delete` DOIT inclure `schoolId` dans le `where`.
  - **Inversion de Dépendance** : Ne jamais accepter `schoolId` depuis un formulaire caché (client-side). Il doit être extrait de la session sécurisée (JWT/Supabase Auth).
- **Couche Service** : Le `schoolId` doit idéalement être passé en premier argument de chaque fonction service pour garantir l'isolation dès la racine.

## 2. Row-Level Security (RLS)

- Même si Prisma gère l'isolation logicielle, **Supabase RLS** doit être activé sur toutes les tables sensibles (`students`, `payments`, `users`) comme filet de sécurité physique au niveau de la DB.

## 3. Validation & Intégrité

- **Zod (Double Validation)** :
  - Côté Client : Pour l'UX immédiate.
  - Côté Serveur (OBLIGATOIRE) : Pour la sécurité. Le schéma Zod doit être la "douane" de chaque Server Action.
- **Types Opacts** : Ne jamais exposer les IDs internes (`cuid`/`uuid`) sans nécessité. Utiliser des IDs métier (ex: Matricule) pour les URLs publiques si possible.

## 4. Données Personnelles (PII)

- **Confidentialité** : Les noms des élèves et les numéros de tuteurs sont des données sensibles (Loi CDP Sénégal).
- **Anonymisation** : Loguer uniquement les IDs, jamais les Noms/Prénoms ou Téléphones.
- **Accès** : Un `TEACHER` ne doit pas avoir accès au montant des dettes d'un parent, sauf si le rôle "Comptable" lui est attribué.

## 5. Suppression de Données

- Préférer le **Soft Delete** (`deletedAt`) pour l'auditabilité financière. Les dossiers financiers d'un élève ne doivent jamais disparaître totalement tant que la comptabilité n'est pas clôturée.
