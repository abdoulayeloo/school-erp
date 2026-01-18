---
trigger: model_decision
description: Utiliser pour la logique métier. Impose le contexte Sénégalais : Monnaie FCFA, dates JJ/MM, paiements Wave/OM, terminologie locale et système scolaire
---

Ce document guide l'IA pour éviter les "hallucinations culturelles" et adapter le produit au marché local sénégalais.

## 1. Formats & Standards

- **Date** : Toujours `DD/MM/YYYY` (ex: 25/01/2026). Le format US `MM/DD/YYYY` est strictement interdit.
- **Monnaie** : Franc CFA (XOF).
  - **Affichage** : `10 000 FCFA` ou `10 000 F`.
  - **Saisie** : Toujours sous forme d'Entier (`number` ou `BigInt`). Pas de décimales.
  - **Séparateur de milliers** : Espace insécable (ex: `10 000`). Pas de virgule.
- **Langue** : Français (Langue administrative).
  - L'interface doit utiliser le **Vouvoiement** ("Vos paramètres", "Veuillez patienter").
  - Termes techniques : "Tuteur", "Matricule", "Mensualité", "Caisse", "Bulletin de notes".

## 2. Système Scolaire (Standard Sénégal)

- **Cycles & Niveaux** :
  - **Préscolaire** : Petite, Moyenne, Grande Section (TPS/PS/MS/GS).
  - **Élémentaire** : CI, CP, CE1, CE2, CM1, CM2.
  - **Moyen** : 6ème, 5ème, 4ème, 3ème. (Examen final : **BFEM**).
  - **Secondaire** : 2nde, 1ère, Terminale. (Examen final : **BAC**).
- **Séries (Secondaire)** :
  - **Littéraires** : L1 (Langue), L2 (Sciences Sociales), L' (Langues Classiques).
  - **Scientifiques** : S1 (Maths/Physique), S2 (Sciences Exp.), S3 (Technique).
- **Évaluation** :
  - Notes sur **20**. Moyenne de passage généralement à **10.00**.
  - Utilisation obligatoire de **Coefficients** par matière.

## 3. Paiements & Communication

- **Canaux Privilégiés** :
  - **SMS** : Canal critique pour les alertes (Retards, Sommation de paiement).
  - **Wave & Orange Money** : Méthodes de paiement digital prioritaires.
  - **WhatsApp** : Support client privilégié par les parents.
- **Pratiques Locales** :
  - Les parents paient souvent en **Espèces** ou par **Dépôt Wave** direct. Le système de "Caisse" doit permettre d'enregistrer ces paiements manuels avec édition de reçu.

## 4. Calendrier

- Respecter les fêtes nationales et religieuses (Tabaski, Korité, Gamou, Magal) qui entraînent des fermetures d'écoles.
- Les années scolaires courent généralement de **Octobre** à **Juillet**.
