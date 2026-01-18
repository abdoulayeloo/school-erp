---
description: Utiliser pour toute logique de frais, paiements ou caisse. Impose la précision monétaire et la traçabilité.
---

# 💰 Logique Financière & Arithmétique

La gestion de l'argent est le cœur du School ERP. Aucune erreur n'est permise.

## 1. Précision Totale (No Float)

- **Principe** : Ne JAMAIS utiliser de `Float` ou `Double` pour stocker ou calculer des montants.
- **Stockage** : Utiliser le type `Int` (ou `BigInt` pour les sommes massives) dans Prisma.
- **Calcul** : Tout calcul de remise, taxe ou prorata doit être arrondi à l'unité supérieure ou inférieure **entière** (le Franc CFA n'ayant pas de centimes).

## 2. Immutabilité des Reçus

- Un paiement validé ne doit jamais être supprimé (`Delete`). Il peut être "Annulé" via une transaction de contrepartie ou un statut `CANCELLED`, mais la trace doit subsister en DB.
- Chaque paiement doit générer un **Numéro de Reçu** unique et séquentiel.

## 3. La Caisse (Journal de bord)

- Toute entrée d'argent doit être liée à un `User` (l'opérateur de caisse).
- La clôture de caisse (Journalière) est obligatoire. Le système doit pouvoir sortir un rapport "Prévu vs Réel".

## 4. Devises & Formats

- La devise par défaut est le **XOF** (Franc CFA).
- Symbole : Toujours placer le code `FCFA` ou `F` après le montant.
- Exemple : `15 000 FCFA`.
