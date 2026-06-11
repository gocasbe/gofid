# GOFID - Frontend Web/PWA

GOFID est l’application Next.js utilisée par les clients, caissiers et
administrateurs pour consulter les points, afficher le QR code, gérer les
magasins, envoyer des promotions et contacter le support.

> **Note**: Ce dépôt contient uniquement le frontend Next.js. Le backend doit être déployé séparément.

## Installation de l'environnement

### Prérequis

Avant de commencer, assurez-vous d’avoir les outils suivants installés sur votre machine :
- Node.js (v20+) : [Télécharger Node.js](https://nodejs.org/)
- Git : [Télécharger Git](https://git-scm.com/)
- VS Code (optionnel) : [Télécharger VS Code](https://code.visualstudio.com/)


### Étapes d'installation

#### 1. Installation du Frontend (Next.js)

Commencez par cloner le projet, ensuite, installez les dépendances:

## Démarrage rapide

```bash
# Cloner
git clone https://github.com/gocasbe/gofid.git
cd gofid

# Variables d'environnement
cp .env.example .env
# Configurez NEXT_PUBLIC_BACKEND_URL avec l'URL de votre API backend

# Avec Docker
docker compose up

# Sans Docker
npm install
npm run dev
```

## Configuration

1. Configurez le fichier `.env` à la racine du projet :

**.env**

```ini
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_ONESIGNAL_APP_ID=
```

## Fonctionnalités Récentes

- Session persistante via `/api/auth/verify-token`.
- QR code client visible immédiatement sur le tableau de bord.
- Notifications avec badge non lu, historique et marquage à l’ouverture.
- Login Google web/PWA via `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
- Support interne depuis la page contact, avec WhatsApp en secours.
- Gestion des magasins multi-magasin côté admin.
- Liste clients mobile en cartes lisibles.
- Upload avatar désactivé temporairement, remplacé par initiales.

## Structure du projet

```
gofid/
├── src/                 # Source code Next.js
│   ├── components/      # Composants React
│   ├── app/            # Pages Next.js App Router
│   └── lib/            # Utilitaires et configurations
├── public/             # Fichiers statiques
├── .github/            # Workflows CI/CD
├── Dockerfile          # Configuration Docker
├── docker-compose.yml  # Développement local
└── README.md
```

## Commandes utiles

Voici quelques commandes pratiques à connaître :

| Commande                        | Description                     |
|--------------------------------|---------------------------------|
| `npm run build`                | Génère la version de production |
| `npm run lint`                 | Analyse le code pour détecter les erreurs |
| `npm run lint:fix`             | Corrige automatiquement les erreurs de linting |
| `npm run type-check`           | Vérifie les types TypeScript |
| `npm test`                     | Exécute les tests (quand configuré) |

## Déploiement

### Déploiement automatique (recommandé)
- **Frontend**: Déployé automatiquement sur Vercel via GitHub Actions

### Déploiement manuel
- **Frontend**: Déployer sur Vercel, Netlify ou tout autre hébergeur compatible Next.js
- **Docker**: Utiliser `docker build` et `docker run` pour déploiement conteneurisé

### Variables d'environnement en production
Configurez `NEXT_PUBLIC_BACKEND_URL` avec l'URL de votre API backend en production.
En développement, le service worker PWA n'est pas enregistré pour éviter les
caches stales. En production, l'application enregistre `public/sw.js`, qui
fournit les notifications push et une page hors ligne minimale.

## Contribution

Si vous souhaitez contribuer au projet :

1. Créez une nouvelle branche :
   ```bash
   git checkout -b feature/nom-de-la-fonction
   ```
2. Effectuez vos modifications
3. Poussez votre branche :
   ```bash
   git push origin feature/nom-de-la-fonction
   ```
4. Ouvrez une pull request sur GitHub

## Support

Pour toute question ou demande de support, vous pouvez nous contacter à l’adresse suivante : [dev-support@maduka.com](mailto:dev-support@maduka.com)
