// ===============================
// Notas Personales (frontend puro)
// Persistencia: localStorage
// ===============================

// Estado / storage
const storeKey = 'notas.v1';
let notas = load();
let editingId = null; // null => creando

// Exponer funciones que usa el HTML (botón "Crear nota" del estado vacío)
window.app = { openEditor };

function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7) }

function load(){
  try { return JSON.parse(localStorage.getItem(storeKey)) || [] }
  catch { return [] }
}
function persist(){ localStorage.setItem(storeKey, JSON.stringify(notas)) }

// CRUD
function crear(titulo, cuerpo){
  titulo = (titulo||'').trim();
  cuerpo = (cuerpo||'').trim();
  if(!titulo) throw new Error('El título es obligatorio');
  if(!cuerpo) throw new Error('El cuerpo es obligatorio');

  const now = new Date().toISOString();
  const n = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2,7),
    titulo,
    cuerpo,
    creadaEn: now,
    editadaEn: null
  };
  notas.unshift(n);
  persist();
  return n;
}

function editar(id, nuevoTitulo, nuevoCuerpo){
  const i = notas.findIndex(n => n.id === id);
  if(i === -1) throw new Error('No existe una nota con ese id');

  const t = (nuevoTitulo??'').trim();
  const c = (nuevoCuerpo??'').trim();
  if(!t && !c) throw new Error('Debes enviar al menos un campo no vacío');

  if(t) notas[i].titulo = t;
  if(c) notas[i].cuerpo = c;
  notas[i].editadaEn = new Date().toISOString();
  persist();
  return notas[i];
}

function eliminar(id){
  const i = notas.findIndex(n => n.id === id);
  if(i === -1) return false;
  notas.splice(i,1);
  persist();
  return true;
}

function eliminarTodo(){
  notas = [];
  persist();
}

// ===== UI =====
const elList = document.getElementById('list');
const elEmpty = document.getElementById('empty');
const elCount = document.getElementById('count');
const elSearch = document.getElementById('search');
const elSort = document.getElementById('sort');
const dlg = document.getElementById('editor');
const fTitle = document.getElementById('fTitle');
const fBody = document.getElementById('fBody');
const dlgTitle = document.getElementById('dlgTitle');
const toast = document.getElementById('toast');

document.getElementById('btnNew').addEventListener('click', ()=> openEditor());
document.getElementById('btnClear').addEventListener('click', ()=> {
  if(confirm('¿Borrar todas las notas? Esta acción no se puede deshacer.')){
    eliminarTodo(); render(); notify('Notas eliminadas');
  }
});
elSearch.addEventListener('input', ()=> render());
elSort.addEventListener('change', ()=> render());

function formatDate(iso){
  const d = new Date(iso);
  return d.toLocaleString();
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, m => (
    {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]
  ));
}

function render(){
  const q = (elSearch.value||'').toLowerCase();
  let data = notas.filter(n =>
    n.titulo.toLowerCase().includes(q) ||
    n.cuerpo.toLowerCase().includes(q)
  );

  switch(elSort.value){
    case 'created': data.sort((a,b)=> new Date(a.creadaEn)-new Date(b.creadaEn)); break;
    case '-created': data.sort((a,b)=> new Date(b.creadaEn)-new Date(a.creadaEn)); break;
    case 'title': data.sort((a,b)=> a.titulo.localeCompare(b.titulo)); break;
    case '-title': data.sort((a,b)=> b.titulo.localeCompare(a.titulo)); break;
  }

  elCount.textContent = `${data.length} nota${data.length!==1?'s':''}`;
  elList.innerHTML = '';

  if(data.length===0){ elEmpty.hidden = false; return; }
  elEmpty.hidden = true;

  for(const n of data){
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="row-spread">
        <h3 title="${escapeHtml(n.titulo)}">${escapeHtml(n.titulo)}</h3>
        <div class="row">
          <button class="btn btn-ghost" data-edit title="Editar">✏️</button>
          <button class="btn btn-danger" data-del title="Eliminar">🗑</button>
        </div>
      </div>
      <p>${escapeHtml(n.cuerpo)}</p>
      <div class="meta">
        <span>Creada: ${formatDate(n.creadaEn)}</span>
        <span>•</span>
        <span>Editada: ${n.editadaEn ? formatDate(n.editadaEn) : '-'}</span>
      </div>
    `;
    card.querySelector('[data-edit]').addEventListener('click', ()=> openEditor(n));
    card.querySelector('[data-del]').addEventListener('click', ()=> {
      if(confirm('¿Eliminar esta nota?')){ eliminar(n.id); render(); notify('Nota eliminada'); }
    });
    elList.appendChild(card);
  }
}

function openEditor(nota){
  editingId = nota?.id ?? null;
  dlgTitle.textContent = editingId ? 'Editar nota' : 'Nueva nota';
  fTitle.value = nota?.titulo ?? '';
  fBody.value = nota?.cuerpo ?? '';
  dlg.showModal();
}

document.getElementById('btnSave').addEventListener('click', (e)=>{
  e.preventDefault(); // evita cierre si hay error
  try{
    if(editingId){
      editar(editingId, fTitle.value, fBody.value);
      notify('Nota actualizada');
    } else {
      crear(fTitle.value, fBody.value);
      notify('Nota creada');
    }
    dlg.close();
    render();
  }catch(err){
    alert(err.message);
  }
});

function notify(msg){
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(()=> toast.classList.remove('show'), 1600);
}

// Semilla de ejemplo
if(notas.length===0){
  try{ crear('Bienvenido 👋', 'Crea, edita y elimina tus notas. Usa la búsqueda para filtrar.'); }catch{}
}

render();

if(typeof module !== 'undefined'){
  module.exports = { crear, editar, eliminar, eliminarTodo, load, persist };
}