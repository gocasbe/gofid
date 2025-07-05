# GOFID - Application de Fidélisation Client

![GOFID Logo](public/images/logoMaduka.png)  
GOFID est un système de fidélisation conçu pour les commerces souhaitant récompenser leurs clients et améliorer leur expérience d’achat.

## Installation de l'environnement

### Prérequis

Avant de commencer, assurez-vous d’avoir les outils suivants installés sur votre machine :
- Node.js (v20+) : [Télécharger Node.js](https://nodejs.org/)
- XAMPP (pour MySQL) : [Télécharger XAMPP](https://www.apachefriends.org/)
- Git : [Télécharger Git](https://git-scm.com/)
- VS Code (optionnel) : [Télécharger VS Code](https://code.visualstudio.com/)


### Étapes d’installation

#### 1. Installation du Frontend (Next.js)

Commencez par cloner le projet, ensuite, installez les dépendances:
> Client
```bash
git clone https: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@github.com/gocasbe/gofid.git
cd gofid
npm install
```

#### 2. Installation du Backend (Node.js)

> Serveur

```bash
git clone https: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@github.com/gocasbe/gofid-server.git
cd /serveur gofid
npm install
```

#### 3. Mise en place de la base de données

Sur Windows :
1. Téléchargez et installez XAMPP depuis [apachefriends.org](https://www.apachefriends.org)
2. Lancez Apache et MySQL via le panneau de contrôle XAMPP

Sur Linux :
Utilisez la commande suivante pour démarrer XAMPP :

```bash
sudo /opt/lampp/lampp start
```

## Configuration

1. Créez une base de données nommée `GOFID` dans phpMyAdmin
2. Ajoutez les fichiers `.env` dans les répertoires `backend` et `frontend` avec le contenu suivant :

**backend/.env**

```ini
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=GOFID
PORT=5000
```

**frontend/.env**

```ini
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Lancement de l'application

Voici les différentes commandes pour démarrer les services du projet :

| Composant   | Commande         | Port  |
|-------------|------------------|-------|
| Backend     | `npm run dev`    | 5000  |
| Frontend    | `npm run dev`    | 3000  |
| MySQL       | XAMPP            | 3306  |

## Structure du projet

```
gofid/
├── frontend/
│   ├── components/   # Composants React
│   ├── pages/        # Pages Next.js
│   └── public/       # Fichiers statiques
├── backend/
│   ├── models/       # Modèles Sequelize
│   ├── routes/       # Routes de l’API
│   └── migrations/   # Scripts de migration
└── README.md
```

## Commandes utiles

Voici quelques commandes pratiques à connaître :

| Commande                        | Description                     |
|--------------------------------|---------------------------------|
| `npm run build`                | Génère la version de production |
| `npx sequelize-cli db:migrate` | Exécute les migrations SQL      |
| `npm run lint`                 | Analyse le code pour détecter les erreurs |

## Déploiement

Pour le déploiement, voici quelques recommandations :

- Déployer le frontend sur Vercel
- Héberger le backend sur une instance AWS EC2
- Utiliser AWS RDS pour la base de données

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