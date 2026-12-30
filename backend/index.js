const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const texto = v => typeof v === 'string' && v.trim() !== '';

function crud(tabla, campos, esValido) {
  const ruta = `/api/${tabla}`;
  const buscar = id => db.prepare(`SELECT * FROM ${tabla} WHERE id = ?`).get(id);

  app.get(ruta, (req, res) => {
    res.json(db.prepare(`SELECT * FROM ${tabla}`).all());
  });

  app.get(`${ruta}/:id`, (req, res) => {
    const fila = buscar(req.params.id);
    if (!fila) return res.status(404).json({ error: 'No encontrado' });
    res.json(fila);
  });

  app.post(ruta, (req, res) => {
    const datos = req.body ?? {};
    if (!esValido(datos)) return res.status(400).json({ error: 'Datos inválidos' });
    const marcas = campos.map(() => '?').join(', ');
    const r = db.prepare(`INSERT INTO ${tabla} (${campos.join(', ')}) VALUES (${marcas})`)
      .run(...campos.map(c => datos[c]));
    res.status(201).json(buscar(r.lastInsertRowid));
  });

  app.put(`${ruta}/:id`, (req, res) => {
    const datos = req.body ?? {};
    if (!buscar(req.params.id)) return res.status(404).json({ error: 'No encontrado' });
    if (!esValido(datos)) return res.status(400).json({ error: 'Datos inválidos' });
    const cambios = campos.map(c => `${c} = ?`).join(', ');
    db.prepare(`UPDATE ${tabla} SET ${cambios} WHERE id = ?`)
      .run(...campos.map(c => datos[c]), req.params.id);
    res.json(buscar(req.params.id));
  });

  app.delete(`${ruta}/:id`, (req, res) => {
    if (!buscar(req.params.id)) return res.status(404).json({ error: 'No encontrado' });
    db.prepare(`DELETE FROM ${tabla} WHERE id = ?`).run(req.params.id);
    res.json({ mensaje: 'Eliminado' });
  });
}

crud('categorias', ['nombre'], d => texto(d.nombre));

crud('productos', ['nombre', 'precio', 'stock', 'categoria_id'], d =>
  texto(d.nombre) &&
  typeof d.precio === 'number' && d.precio > 0 &&
  Number.isInteger(d.stock) && d.stock >= 0 &&
  Number.isInteger(d.categoria_id));

app.use((err, req, res, next) => {
  if (err.message.includes('constraint')) {
    return res.status(400).json({ error: 'Dato repetido o categoría relacionada no válida' });
  }
  const estado = err.status || 500;
  res.status(estado).json({ error: estado === 500 ? 'Error del servidor' : 'Solicitud inválida' });
});

app.listen(3000, () => console.log('API en http://localhost:3000'));

