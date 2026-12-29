const KEY = 'gasket.contacts';
const $ = id => document.getElementById(id);
const form = $('form');
let contacts = [];
let editing = null;

try { contacts = Gasket.merge([], JSON.parse(localStorage.getItem(KEY) || '[]')); }
catch { $('error').textContent = 'Saved contacts could not be read.'; }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(contacts)); $('error').textContent = ''; }
  catch { $('error').textContent = 'Could not save. Check your browser storage settings.'; }
  render();
}

function today() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function button(text, onClick) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'ghost'; b.textContent = text; b.onclick = onClick;
  return b;
}

function item(c) {
  const li = document.createElement('li');
  const lines = [c.name, [c.role, c.workplace].filter(Boolean).join(', '),
    c.met && 'Met: ' + c.met, c.followUp && 'Follow up: ' + c.followUp];
  lines.filter(Boolean).forEach((text, i) => {
    const p = document.createElement('p');
    if (i === 0) p.appendChild(document.createElement('strong')).textContent = text;
    else p.textContent = text;
    li.appendChild(p);
  });
  const row = li.appendChild(document.createElement('div'));
  row.className = 'row';
  row.append(
    button('Edit', () => {
      editing = c.id;
      for (const f of ['name', 'role', 'workplace', 'met', 'followUp']) form.elements[f].value = c[f];
      $('formTitle').textContent = 'Edit contact'; $('cancel').hidden = false;
      form.scrollIntoView();
    }),
    button('Delete', () => {
      if (!confirm('Delete ' + c.name + '?')) return;
      contacts = contacts.filter(x => x.id !== c.id);
      if (editing === c.id) reset();
      save();
    })
  );
  return li;
}

function render() {
  const groups = Gasket.split(contacts, today(), $('search').value);
  for (const id of ['due', 'others']) {
    const items = groups[id].map(item);
    if (!items.length) {
      const li = document.createElement('li'); li.textContent = 'No one here yet.'; items.push(li);
    }
    $(id).replaceChildren(...items);
  }
}

function reset() {
  editing = null; form.reset();
  $('formTitle').textContent = 'Add a contact'; $('cancel').hidden = true;
}

form.onsubmit = e => {
  e.preventDefault();
  const c = Gasket.clean({ ...Object.fromEntries(new FormData(form)), id: editing });
  if (!c) { $('error').textContent = 'Enter a name.'; return; }
  contacts = Gasket.merge(contacts, [c]);
  reset(); save();
};
$('cancel').onclick = reset;
$('search').oninput = render;
$('export').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(contacts, null, 2)], { type: 'application/json' }));
  a.download = 'gasket-backup.json';
  a.click();
};
$('import').onchange = async e => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(data)) throw new Error();
    contacts = Gasket.merge(contacts, data);
    save();
  } catch { $('error').textContent = 'That file is not a Gasket backup.'; }
  e.target.value = '';
};
render();
