# Arkanum 1.1.1 — récupération des grimoires

Les archives privées sont livrées en cinq scripts de transport des octets AES-GCM déjà chiffrés. Ils alimentent `globalThis.ARK_SEALED_TRANSPORT` avant `secret-vault-v2.1.js`; le contenu ne contient ni clé ni texte déchiffré. Le chargement direct `.bin` reste une solution de repli. Les clés locales existantes sont conservées et les octets chiffrés sont enregistrés avec les acquisitions dans IndexedDB, si l’espace le permet. Le format cryptographique et les clés d’initiation sont inchangés.

Le dépôt public contient uniquement les sources, pas le catalogue privé, les paquets chiffrés ou leurs clés. Le déploiement complet demeure sur le site privé. Aucun effacement de la base locale n’est requis.
