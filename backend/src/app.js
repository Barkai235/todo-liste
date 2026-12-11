import express from 'express';
import { fileURLToPath } from 'node:url';

const dossierFrontend = fileURLToPath(new URL('../../frontend', import.meta.url));
const COLONNES = 'id, title, done, created_at';

export function createApp(db) {
  const app = express();
  app.use(express.json());
  app.use(express.static(dossierFrontend));

  // Utilisé par l'hébergeur pour vérifier que l'application et la base répondent
  app.get('/api/health', async (req, res) => {
    await db.query('SELECT 1');
    res.json({ status: 'ok' });
  });

  // Fonctionnalité 1 : afficher et ajouter des tâches
  app.get('/api/tasks', async (req, res) => {
    res.json(await db.query(`SELECT ${COLONNES} FROM tasks ORDER BY id DESC`));
  });

  app.post('/api/tasks', async (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title || title.length > 200) {
      return res.status(400).json({ error: 'Le titre doit contenir entre 1 et 200 caractères.' });
    }
    const [task] = await db.query(`INSERT INTO tasks (title) VALUES ($1) RETURNING ${COLONNES}`, [title]);
    res.status(201).json(task);
  });

  // Fonctionnalité 2 : marquer une tâche comme terminée (ou non)
  app.patch('/api/tasks/:id', async (req, res) => {
    const id = Number(req.params.id);
    const done = req.body?.done;
    if (!Number.isInteger(id) || id < 1 || id > 2147483647 || typeof done !== 'boolean') {
      return res.status(400).json({ error: 'Requête invalide.' });
    }
    const [task] = await db.query(`UPDATE tasks SET done = $1 WHERE id = $2 RETURNING ${COLONNES}`, [done, id]);
    if (!task) return res.status(404).json({ error: 'Tâche introuvable.' });
    res.json(task);
  });

  // Fonctionnalité 3 : supprimer une tâche
  app.delete('/api/tasks/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
      return res.status(400).json({ error: 'Requête invalide.' });
    }
    const [task] = await db.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
    if (!task) return res.status(404).json({ error: 'Tâche introuvable.' });
    res.status(204).end();
  });

  // Gestion des erreurs : on journalise le détail, on ne le montre pas à l'utilisateur
  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Erreur du serveur.' : 'Requête invalide.' });
  });

  return app;
}
