const storeKey = 'notas.v1';
let notas = [];

function load() {
  return JSON.parse(localStorage.getItem(storeKey) || '[]');
}

function persist() {
  localStorage.setItem(storeKey, JSON.stringify(notas));
}

function crear(titulo, cuerpo) {
  titulo = (titulo || '').trim();
  cuerpo = (cuerpo || '').trim();
  if (!titulo) throw new Error('El título es obligatorio');
  if (!cuerpo) throw new Error('El cuerpo es obligatorio');

  const n = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    titulo,
    cuerpo,
    creadaEn: new Date().toISOString(),
    editadaEn: null
  };
  notas.unshift(n);
  persist();
  return n;
}

function editar(id, nuevoTitulo, nuevoCuerpo) {
  const i = notas.findIndex(n => n.id === id);
  if (i === -1) throw new Error('No existe una nota con ese id');

  const t = (nuevoTitulo ?? '').trim();
  const c = (nuevoCuerpo ?? '').trim();
  if (!t && !c) throw new Error('Debes enviar al menos un campo no vacío');

  if (t) notas[i].titulo = t;
  if (c) notas[i].cuerpo = c;
  notas[i].editadaEn = new Date().toISOString();
  persist();
  return notas[i];
}

function eliminar(id) {
  const i = notas.findIndex(n => n.id === id);
  if (i === -1) return false;
  notas.splice(i, 1);
  persist();
  return true;
}

function eliminarTodo() {
  notas = [];
  persist();
}
function resetNotas() {
  notas = [];
  persist();
}
if (typeof module !== 'undefined') {
  module.exports = { crear, editar, eliminar, eliminarTodo, load, persist, resetNotas };
}