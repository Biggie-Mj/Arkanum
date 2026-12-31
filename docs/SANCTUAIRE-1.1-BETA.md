# Sanctuaire 1.1 bêta

20 dossiers en français, 70 sections et 21 tableaux (192 lignes, plusieurs jets intégrés). Les dossiers et le catalogue ne sont pas inclus dans cette branche source. Sur le site privé, ils sont regroupés en packs AES-GCM v2. Les clés d’initiation définitives sont construites à partir de prophéties et de nombres et ne figurent pas dans le dépôt.

Migration : un ancien CryptoKey enregistré dans IndexedDB déchiffre une enveloppe AES-GCM v2 contenant la nouvelle clé brute ; elle est importée en CryptoKey non exportable. Un nouvel accès passe uniquement par le mot de passe de prophétie. Tant que les enveloppes de migration sont distribuées, une personne disposant de l’ancien mot de passe et du sel de son ancien pack pourrait reproduire cette migration : ce dispositif est un verrou de jeu local, pas un contrôle d’accès serveur.

Test WebCrypto simulant le stockage : migration runes + anneaux 891 fiches, 20 nouvelles clés, 1248 fiches uniques, restauration après clonage des grants. Le test Safari de navigation et redirection demeure disponible.
