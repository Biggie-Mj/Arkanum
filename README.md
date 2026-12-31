# Arkanum — 0.8.1

Interface française des archives arcaniques de l’école de magie d’Eredhen.

## Démarrage

Ouvrir la publication GitHub Pages dans un navigateur moderne.
Le dépôt contient le code et les visuels d’interface, mais pas le catalogue privé.
Cliquer sur **Importer une base**, puis choisir le fichier autonome Arkanum ou un catalogue JSON compatible. L’import est analysé sans exécuter le HTML. La base et ses icônes sont enregistrées dans IndexedDB sur cet appareil et restaurées automatiquement à la prochaine ouverture.

Les sorts personnels, grimoires, favoris et préférences sont migrés depuis le stockage local de la version précédente. Les sauvegardes globales JSON sont disponibles dans **Sauvegardes** ; une restauration fusionne les données, avec priorité aux données personnelles existantes en cas de conflit. Conserver une copie dans Fichiers : le navigateur peut effacer son stockage (suppression volontaire, navigation privée, contraintes de stockage). Aucun transfert du catalogue ou des données personnelles vers GitHub. Les sauvegardes sont propres au navigateur, à l’appareil et à l’adresse du site.

## Version 0.8.1

- Base importée persistante et restauration au démarrage.
- Migration des données personnelles existantes, enregistrement transactionnel.
- Export/restauration d’une sauvegarde globale.
- Interface, illustrations et fonctionnalités 0.8 conservées.

## Branche d’essai Arcane Motion 0.9.6

Voir [les effets intégrés et le protocole de validation](docs/ARCANE-MOTION.md). Le réglage se trouve dans Atelier → Animations magiques. Cette version est à valider avant publication.
