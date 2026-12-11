import { createApp } from './app.js';
import { createDb } from './db.js';
import { migrate } from './migrate.js';

const port = process.env.PORT || 3000;
const db = await createDb();
await migrate(db);

const server = createApp(db).listen(port, (err) => {
  if (err) throw err;
  console.log(`Todo-liste disponible sur http://localhost:${port}`);
});

// Arrêt propre (Ctrl+C en local, redéploiement en production)
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
    server.closeAllConnections();
  });
}
