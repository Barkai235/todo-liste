# Todo-liste

Mini projet pour apprendre à faire évoluer une application en production.

- **Frontend** : HTML, CSS, JavaScript (sans framework), servi par le backend
- **Backend** : Node.js + Express (API REST)
- **Base de données** : PostgreSQL (PGlite embarqué en local, serveur PostgreSQL en production)

## Lancer en local

Prérequis : [Node.js](https://nodejs.org) version 22 LTS ou plus récente. Rien d'autre à installer.

```bash
cd backend
npm install
npm run dev
```

Ouvrez http://localhost:3000. Arrêt : `Ctrl+C`.

Tests : `npm test`

## Structure

```
backend/
  src/server.js    démarrage
  src/app.js       routes de l'API
  src/db.js        connexion à la base
  src/migrate.js   applique les migrations
  migrations/      évolutions de la base (.sql)
  tests/           tests automatiques
frontend/          page web
.github/workflows/ tests automatiques sur GitHub
```

## API

| Méthode | URL | Rôle |
|---|---|---|
| GET | /api/health | état de l'application |
| GET | /api/tasks | liste des tâches |
| POST | /api/tasks | ajouter `{ "title": "..." }` |
| PATCH | /api/tasks/:id | terminer `{ "done": true }` |
| DELETE | /api/tasks/:id | supprimer |

## Feuille de route

- [x] 1. Ajouter et afficher les tâches
- [x] 2. Marquer une tâche comme terminée
- [x] 3. Supprimer une tâche
- [ ] 4. Date d'échéance (nouvelle migration)
- [ ] 5. Filtrer les tâches (toutes / à faire / terminées)

## Règle d'or pour la base

Ne modifiez jamais une migration déjà envoyée en production : créez un nouveau fichier
(par exemple `002_add_due_date.sql`).

## Remarques

- Les données locales sont dans `backend/data/`. Supprimez ce dossier pour repartir de zéro.
- Ne lancez qu'un seul serveur à la fois sur la base locale.
- Il n'y a pas de comptes utilisateurs : une fois en ligne, toute personne ayant l'adresse
  voit et modifie la même liste. N'y mettez rien de privé.
