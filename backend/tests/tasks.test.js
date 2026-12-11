import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { createDb } from '../src/db.js';
import { migrate } from '../src/migrate.js';

let db, server, base;

before(async () => {
  db = await createDb({ url: null, dataDir: null }); // base en mémoire : vos données ne sont pas touchées
  await migrate(db);
  server = createApp(db).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}/api/tasks`;
});

after(async () => {
  server.close();
  await db.close();
});

const envoyer = (url, method, body) =>
  fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('fonctionnalité 1 : ajouter puis afficher une tâche', async () => {
  const res = await envoyer(base, 'POST', { title: '  Apprendre Git  ' });
  assert.equal(res.status, 201);
  const liste = await (await fetch(base)).json();
  assert.equal(liste[0].title, 'Apprendre Git');
  assert.equal(liste[0].done, false);
});

test('un titre vide ou trop long est refusé', async () => {
  assert.equal((await envoyer(base, 'POST', { title: '   ' })).status, 400);
  assert.equal((await envoyer(base, 'POST', { title: 'a'.repeat(201) })).status, 400);
});

test('fonctionnalité 2 : terminer une tâche', async () => {
  const task = await (await envoyer(base, 'POST', { title: 'Déployer' })).json();
  const res = await envoyer(`${base}/${task.id}`, 'PATCH', { done: true });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).done, true);
});

test('terminer une tâche inexistante renvoie 404', async () => {
  assert.equal((await envoyer(`${base}/9999`, 'PATCH', { done: true })).status, 404);
});

test('fonctionnalité 3 : supprimer une tâche', async () => {
  const task = await (await envoyer(base, 'POST', { title: 'À supprimer' })).json();
  assert.equal((await fetch(`${base}/${task.id}`, { method: 'DELETE' })).status, 204);
  const liste = await (await fetch(base)).json();
  assert.ok(!liste.some((t) => t.id === task.id));
  assert.equal((await fetch(`${base}/${task.id}`, { method: 'DELETE' })).status, 404);
});
