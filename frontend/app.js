const liste = document.querySelector('#liste');
const formulaire = document.querySelector('#formulaire');
const champ = document.querySelector('#titre');
const message = document.querySelector('#message');
const compteur = document.querySelector('#compteur');

// Toutes les communications avec le backend passent par cette fonction
async function api(url, method = 'GET', body) {
  const res = await fetch(url, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  // 204 = succès sans contenu (suppression)
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

async function afficher() {
  const tasks = await api('/api/tasks');
  liste.replaceChildren(...tasks.map(creerLigne));
  const restantes = tasks.filter((t) => !t.done).length;
  compteur.textContent = tasks.length ? `${restantes} tâche(s) à faire sur ${tasks.length}` : 'Aucune tâche.';
}

function creerLigne(task) {
  const li = document.createElement('li');
  li.classList.toggle('fait', task.done);

  const case_ = document.createElement('input');
  case_.type = 'checkbox';
  case_.checked = task.done;
  case_.addEventListener('change', () =>
    executer(() => api(`/api/tasks/${task.id}`, 'PATCH', { done: case_.checked })));

  const texte = document.createElement('span');
  texte.textContent = task.title; // textContent protège contre l'injection de HTML (XSS)

  const label = document.createElement('label');
  label.append(case_, texte);
  const supprimer = document.createElement('button');
  supprimer.type = 'button';
  supprimer.className = 'supprimer';
  supprimer.textContent = 'Supprimer';
  supprimer.addEventListener('click', () => {
    if (confirm(`Supprimer « ${task.title} » ?`)) {
      executer(() => api(`/api/tasks/${task.id}`, 'DELETE'));
    }
  });

  li.append(label, supprimer);
  return li;
}

// Exécute une action, rafraîchit la liste et affiche l'erreur éventuelle
async function executer(action) {
  message.textContent = '';
  try {
    await action();
    await afficher();
  } catch (err) {
    message.textContent = `Une erreur est survenue : ${err.message}`;
  }
}

formulaire.addEventListener('submit', (e) => {
  e.preventDefault();
  executer(async () => {
    await api('/api/tasks', 'POST', { title: champ.value });
    champ.value = '';
  });
});

executer(async () => {});
