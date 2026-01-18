---
trigger: model_decision
description: Utiliser pour l'interface (Frontend). Impose Shadcn/UI, Tailwind CSS et la règle critique "Mobile First" (compatible écrans 360px)
---

# 🎨 Styles & Design System (Premium & Mobile-First)

Ce document régit l'apparence et l'expérience utilisateur. L'objectif est un produit "Premium" (Wow effect).

## 1. Design Tokens & Couleurs (OKLCH)

- Utiliser exclusivement les variables CSS OKLCH définies dans `globals.css`.
- **Primary** : `#school-theme-main`. Utiliser pour les actions principales.
- **Feedback** : Toujours utiliser des couleurs sémantiques claires (Vert/Succès, Rouge/Erreur, Orange/Alerte).

## 2. Mobile First (Loi du 360px)

- Le marché sénégalais est 90% mobile. **Breakpoint 360px** est la base.
- **Interfaces Tactiles** : Boutons de min height `44px`. Pas d'actions critiques uniquement au survol (hover).
- **Data Display** : Tables desktop -> Listes de Cards sur mobile.

## 3. Feedback "No Blank Screen"

- **Chargement** : Utiliser des `Skeleton` qui reprennent la forme du contenu final. Pas de spinner générique au milieu de l'écran.
- **Actions** : Tout clic sur un bouton "Enregistrer" doit déclencher un état `isPending` (désactivation + indicateur de chargement).
- **Empty States** : Ne jamais afficher une liste vide sans un message clair et un bouton d'action (ex: "Aucun élève trouvé. [Inscrire un élève]").

## 4. Composants & Layouts

- **Shadcn/UI** : Standard unique. Ne pas modifier les fichiers dans `ui/` sauf pour des ajustements de design system globaux.
- **Icônes** : `Lucide-React`. Taille standard `h-4 w-4` dans les boutons.
- **Typographie** : `DM Sans` (Sans-serif) pour la modernité. `Space Mono` pour les données chiffrées/matricules.

## 5. Accessibilité & Clarté

- Contraste élevé obligatoire pour les conditions de forte luminosité (soleil).
- Messages d'erreur Zod : Toujours en français clair, jamais de messages techniques (`invalid_type` -> "Valeur requise").
