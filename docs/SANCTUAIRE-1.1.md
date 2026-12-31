# Sanctuaire Arkanum 1.1 alpha

Branche expérimentale, sans catalogue privé ni packs chiffrés, ni clés de test. L’environnement privé de test contient les 854 fiches ordinaires et 20 packs. Les 394 fiches secrètes sont réparties en 407 associations (13 redondances). La source publique ne délivre pas de données privées. Les packs sont préparés hors du dépôt.

Format pack v1 : sel 16 octets, IV 12 octets, données AES-GCM et tag 16 octets, PBKDF2 SHA-256 310000 itérations, contexte d’authentification arkanum-sanctuary-v1:<identifiant>. Les clés non exportables sont conservées dans IndexedDB sur l’appareil, jamais les mots de passe.

Tests du moteur WebCrypto : 854 entrées initiales, mauvais code rejeté, 879 après découverte runique, 1248 uniques après toutes les découvertes. Restauration simulée via structuredClone. Validation réelle de IndexedDB sur Safari et sauvegarde portable à compléter ; les guides sont des introductions, non les dossiers exhaustifs.
