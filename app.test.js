const { crear, editar, eliminar, eliminarTodo, load, persist, resetNotas } = require('./notas');

beforeEach(() => {
  localStorage.clear();
  resetNotas(); // reinicia el array interno
});
test('crear nota', () => {
  const n = crear('Mi título', 'Mi cuerpo');
  expect(n.titulo).toBe('Mi título');
  expect(n.cuerpo).toBe('Mi cuerpo');
  expect(load()).toHaveLength(1);
});

test('editar nota', () => {
  const n = crear('Título', 'Cuerpo');
  editar(n.id, 'Nuevo título', 'Nuevo cuerpo');
  const notas = load();
  expect(notas[0].titulo).toBe('Nuevo título');
  expect(notas[0].cuerpo).toBe('Nuevo cuerpo');
});

test('eliminar nota', () => {
  const n = crear('Título', 'Cuerpo');
  expect(eliminar(n.id)).toBe(true);
  expect(load()).toHaveLength(0);
});

test('eliminar todas las notas', () => {
  crear('Nota 1', 'Cuerpo 1');
  crear('Nota 2', 'Cuerpo 2');
  eliminarTodo();
  expect(load()).toHaveLength(0);
});
