
const API = 'http://localhost:3000/api';

async function pedir(ruta, metodo = 'GET', datos) {
  const opciones = { method: metodo, headers: { 'Content-Type': 'application/json' } };
  if (datos) opciones.body = JSON.stringify(datos);
  const respuesta = await fetch(API + ruta, opciones);
  const cuerpo = await respuesta.json();
  if (!respuesta.ok) throw new Error(cuerpo.error || 'Error');
  return cuerpo;
}

const api = {
  listarProductos: () => pedir('/productos'),
  verProducto: id => pedir('/productos/' + id),
  crearProducto: d => pedir('/productos', 'POST', d),
  editarProducto: (id, d) => pedir('/productos/' + id, 'PUT', d),
  borrarProducto: id => pedir('/productos/' + id, 'DELETE'),
  listarCategorias: () => pedir('/categorias'),
  crearCategoria: d => pedir('/categorias', 'POST', d),
  borrarCategoria: id => pedir('/categorias/' + id, 'DELETE'),
};
