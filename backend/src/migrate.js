// Les "migrations" font évoluer la base SANS perdre les données.
// Chaque fichier .sql du dossier migrations/ est exécuté une seule fois, dans l'ordre.
import { readdir, readFile } from 'node:fs/promises';

const dossier = new URL('../migrations/', import.meta.url);

export async function migrate(db) {
  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);

  const dejaFaites = new Set((await db.query('SELECT name FROM schema_migrations')).map((r) => r.name));
  const fichiers = (await readdir(dossier)).filter((f) => f.endsWith('.sql')).sort();

  for (const fichier of fichiers) {
    if (dejaFaites.has(fichier)) continue;
    const sql = await readFile(new URL(fichier, dossier), 'utf8');
    await db.transaction(async (tx) => {
      await tx.exec(sql);
      await tx.query('INSERT INTO schema_migrations (name) VALUES ($1)', [fichier]);
    });
    console.log(`Migration appliquée : ${fichier}`);
  }
}
