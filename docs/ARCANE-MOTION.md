# Arcane Motion — intégration React Bits (0.9.6, essai)

## Principes

Cette branche part de la 0.9.5 tactile. Elle enrichit l'application existante, pas un site de démonstration. Les données, imports, exports, IDs de sorts, sauvegardes et systèmes de navigation sont conservés. Le code est chargé en dernier, après touch.js. Aucun fichier React, GSAP, WebGL, CDN ou appel réseau supplémentaire n'est requis. Le dépôt ne contient pas le catalogue privé.

Le travail reprend et adapte les techniques de React Bits à l'interface native d'Arkanum. Il ne distribue pas un catalogue générique de composants React Bits ni un port autonome. Le code et les effets spécifiques à Arkanum diffèrent des démonstrations amont. Voir LICENSE-REACT-BITS.md (copyright David Haz, 2026).

## Effets intégrés

| Référence React Bits | Adaptation Arkanum | Niveau |
|---|---|---|
| ClickSpark | Étincelles radiales temporaires à la position du toucher, anneau et étoiles sur l'ajout d'un favori | Équilibré / Immersif |
| StarBorder | Reflet circulant sur le contour des cartes et actions importantes, limité à un passage | Équilibré / Immersif |
| GlareHover | Balayage lumineux sur les cartes et boutons principaux au toucher | Équilibré / Immersif |
| SpotlightCard | Éclairage local au point de contact et suivi souris/trackpad | Immersif |
| Magnet | Déplacement de l'icône décorative de quelques pixels, souris/trackpad uniquement | Immersif |
| AnimatedContent | Entrée de la navigation, du filtre, des écoles et des entêtes | Tous (cartes à partir d'Équilibré) |
| FadeContent | Fondu court et translation au changement de sort / page du grimoire | Tous |
| BlurText | Mise au point très brève d'un titre, sans scinder le texte | Immersif |
| ShinyText | Reflet d'or temporaire sur la marque et le titre du sort | Équilibré / Immersif (titre : Immersif) |
| AnimatedList | Entrée échelonnée des premiers résultats visibles | Équilibré / Immersif |
| BounceCards | Entrée échelonnée des premiers grimoires, sans empilement ni déplacement durable | Équilibré / Immersif |
| Orb | Anneaux et halo du véritable glyphe du sort (couleur ArcaneGlow) | Équilibré / Immersif |
| Aurora | Voiles lumineux très légers devant le visuel d'accueil existant | Immersif |
| Particles | Huit particules d'ambiance à l'accueil | Immersif |

Effets complémentaires : onde tactile sur les contrôles de navigation, compression sans déplacement de mise en page, apparition des menus secondaires et des en-têtes de dialogue. Les effets ne retardent jamais l'action métier.

## Réglages

Atelier → Animations magiques → Intensité des effets. Équilibré est sélectionné par défaut et conserve les interactions décoratives sans les fonds animés. Minimal désactive les particules et les flux continus. Immersif active les voiles d'accueil, les particules et les micro-effets supplémentaires. Le niveau est mémorisé localement (clé arkanum:motion-quality), indépendamment du commutateur existant. Réduire les animations dans le système prévaut sur ces préférences.

Le moteur utilise uniquement CSS, Web Animations API, IntersectionObserver et des nœuds temporaires avec nettoyage automatique. L'effort visuel est borné : groupes d'étincelles limités, 6 entrées de résultats, 8 particules d'accueil, aucun filtre animé sur les dizaines d'icônes de liste. Les boucles d'accueil et de fiche sont suspendues hors écran, derrière les dialogues et lorsque l'onglet est masqué. En l'absence de Web Animations ou IntersectionObserver, le rendu reste utilisable.

Le mode hors ligne ne reçoit aucune nouvelle dépendance. Le dépôt 0.9.5 n'ayant pas de service worker, l'ouverture initiale d'une page non mise en cache hors connexion reste une limite préexistante. Le chantier ne modifie pas les caches ni les données utilisateur.

## Vérification

- Syntaxe JS (Node), structure HTML, existence des IDs des contrôles et ordre du nouveau script : vérifiés.
- Test de la logique des trois intensités avec DOM simulé : préférence locale, commutateur, réduction des animations et visibilité de l'onglet.
- Extraction de couleur d'un glyphe rouge et retour neutre sur une image transparente : vérifiés sur ArcaneGlow.
- Test visuel/e2e navigateur non exécuté dans l'environnement de travail : binaire Chromium manquant. À valider sur Safari iPhone et iPad avant fusion. Les performances réelles et l'autonomie ne sont pas mesurées.

Pour une validation locale avec un navigateur Playwright installé : lancer un serveur HTTP à la racine du dépôt (par exemple `python -m http.server 8765`), puis lancer `node tests/arcane-motion.smoke.cjs` dans un environnement contenant Playwright. Le test utilise exclusivement un catalogue fictif et plusieurs tailles de fenêtre.

## Sources consultées

- [ClickSpark.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Animations/ClickSpark/ClickSpark.jsx) — blob `63759ea3d3617aef8a255d2f6d004c5a5c32c027`
- [StarBorder.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Animations/StarBorder/StarBorder.jsx) — blob `5574b467dc166209b65448103d40f53a9186758b`
- [GlareHover.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Animations/GlareHover/GlareHover.jsx) — blob `bfc9602dc5d4117ae2d640996818305289761b91`
- [SpotlightCard.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Components/SpotlightCard/SpotlightCard.jsx) — blob `ae052fce900c0f1062db866a2997a0429b744a21`
- [Magnet.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Animations/Magnet/Magnet.jsx) — blob `92d1034f246c8ceed52b855efef251047be64c36`
- [AnimatedContent.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Animations/AnimatedContent/AnimatedContent.jsx) — blob `05bd1f042a1bc862a450902f6af8153e78c67ed8`
- [FadeContent.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Animations/FadeContent/FadeContent.jsx) — blob `300ecdaf99802bc78e9cecaca3842acb54e24902`
- [BlurText.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/TextAnimations/BlurText/BlurText.jsx) — blob `45d5549d36549a3b2426b41fc8ea1324b34aba6d`
- [ShinyText.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/TextAnimations/ShinyText/ShinyText.jsx) — blob `1048bc3d8089bca4e97dc545af228bce0687956d`
- [AnimatedList.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Components/AnimatedList/AnimatedList.jsx) — blob `ff4bea4c3c4bc44ac1f9f42906fbd501103e4ee5`
- [BounceCards.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Components/BounceCards/BounceCards.jsx) — blob `5df82cabb8497a34d23db93e25658e3510b466cf`
- [Orb.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Backgrounds/Orb/Orb.jsx) — blob `893a7145531a98c2bc87777b4bb0afd8459466c0`
- [Aurora.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Backgrounds/Aurora/Aurora.jsx) — blob `ea1b8cf8b36aa021713c3ddb7fbefd0754d0879f`
- [Particles.jsx](https://github.com/DavidHDev/react-bits/blob/main/src/content/Backgrounds/Particles/Particles.jsx) — blob `302a4bded497dbf8927d2b13edc66f10e7442fe5`

Licence source : [React Bits LICENSE.md](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) (blob `4069ce9d0ef1a712c93d6ce48ade5d5667e0f5ee`).
