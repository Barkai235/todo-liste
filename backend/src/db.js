// Accès à la base de données.
// - DATABASE_URL défini  -> vrai serveur PostgreSQL (production)
// - DATABASE_URL absent  -> PGlite, un PostgreSQL embarqué (local, rien à installer)
import { fileURLToPath } from 'node:url';

const dossierLocal = fileURLToPath(new URL('../data', import.meta.url));

export async function createDb({ url = process.env.DATABASE_URL, dataDir = dossierLocal } = {}) {
  if (url) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({ connectionString: url });
    // Évite que le serveur s'arrête si la base coupe une connexion inactive
    pool.on('error', (err) => console.error('Erreur PostgreSQL :', err.message));

    return {
      query: async (sql, params) => (await pool.query(sql, params)).rows,
      async transaction(travail) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          await travail({
            exec: (sql) => client.query(sql),
            query: (sql, params) => client.query(sql, params),
          });
          await client.query('COMMIT');
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        } finally {
          client.release();
        }
      },
      close: () => pool.end(),
    };
  }

  const { PGlite } = await import('@electric-sql/pglite');
  // dataDir = null : base en mémoire (utilisée par les tests)
  const lite = new PGlite(dataDir ?? undefined);
  await lite.waitReady;

  return {
    query: async (sql, params) => (await lite.query(sql, params)).rows,
    transaction: (travail) => lite.transaction(travail),
    close: () => lite.close(),
  };
}
