import { useState, useEffect } from 'react';
import api from '../services/api';

const Libros = () => {
  const [libros, setLibros] = useState([]);
  const [prestamos, setPrestamos] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [libroEditando, setLibroEditando] = useState(null);
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [soloPrestados, setSoloPrestados] = useState(false);
  const [formulario, setFormulario] = useState({
    titulo: '',
    autor: '',
    año_publicacion: '',
    disponible: true,
  });

  useEffect(() => {
    cargarLibros();
    cargarPrestamos();
  }, []);

  const cargarLibros = async () => {
    try {
      const respuesta = await api.get('/libros/');
      setLibros(respuesta.data);
    } catch (error) {
      console.error('Error al cargar libros:', error);
    }
  };

  const cargarPrestamos = async () => {
    try {
      const respuesta = await api.get('/prestamos/');
      setPrestamos(respuesta.data);
    } catch (error) {
      console.error('Error al cargar préstamos:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (libroEditando) {
        await api.put(`/libros/${libroEditando.id}/`, formulario);
      } else {
        await api.post('/libros/', formulario);
      }
      cargarLibros();
      limpiarFormulario();
    } catch (error) {
      console.error('Error al guardar libro:', error);
    }
  };

  const handleEditar = (libro) => {
    setLibroEditando(libro);
    setFormulario({
      titulo: libro.titulo,
      autor: libro.autor,
      año_publicacion: libro.año_publicacion,
      disponible: libro.disponible,
    });
    setMostrarFormulario(true);
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este libro?')) {
      try {
        await api.delete(`/libros/${id}/`);
        cargarLibros();
      } catch (error) {
        console.error('Error al eliminar libro:', error);
      }
    }
  };

  const limpiarFormulario = () => {
    setFormulario({
      titulo: '',
      autor: '',
      año_publicacion: '',
      disponible: true,
    });
    setLibroEditando(null);
    setMostrarFormulario(false);
  };

  const librosPrestadosIds = prestamos
    .filter(prestamo => !prestamo.devuelto)
    .map(prestamo => {
      const libroId = typeof prestamo.libro === 'object' ? prestamo.libro.id : prestamo.libro;
      return Number(libroId);
    });

  console.log('Préstamos activos:', prestamos.filter(p => !p.devuelto));
  console.log('IDs de libros prestados:', librosPrestadosIds);
  console.log('Todos los libros:', libros.map(l => ({ id: l.id, titulo: l.titulo })));
  console.log('soloPrestados activo:', soloPrestados);

  let librosFiltrados = libros;

  if (soloDisponibles) {
    librosFiltrados = librosFiltrados.filter(libro => libro.disponible);
  } else if (soloPrestados) {
    librosFiltrados = librosFiltrados.filter(libro => {
      const libroId = Number(libro.id);
      const encontrado = librosPrestadosIds.includes(libroId);
      console.log(`Libro ${libro.titulo} (ID: ${libroId}) - Encontrado: ${encontrado}`);
      return encontrado;
    });
    console.log('Libros filtrados (prestados):', librosFiltrados);
  }

  const getTitulo = () => {
    return 'Gestión de Libros';
  };

  return (
    <>
      <div className="page-title-container">
        <h1>{getTitulo()}</h1>
      </div>
      <div className="container">
      
      <div className="controls">
        <button onClick={() => setMostrarFormulario(!mostrarFormulario)}>
          {mostrarFormulario ? 'Ocultar Formulario' : 'Nuevo Libro'}
        </button>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={soloDisponibles}
            onChange={(e) => {
              if (e.target.checked) {
                setSoloDisponibles(true);
                setSoloPrestados(false); // Deseleccionar el otro
              } else {
                setSoloDisponibles(false);
              }
            }}
          />
          Solo disponibles
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={soloPrestados}
            onChange={(e) => {
              if (e.target.checked) {
                setSoloPrestados(true);
                setSoloDisponibles(false); // Deseleccionar el otro
              } else {
                setSoloPrestados(false);
              }
            }}
          />
          Mostrar solo libros reservados
        </label>
      </div>

      {mostrarFormulario && (
        <form onSubmit={handleSubmit} className="formulario">
          <h2>{libroEditando ? 'Editar Libro' : 'Nuevo Libro'}</h2>
          <input
            type="text"
            placeholder="Título"
            value={formulario.titulo}
            onChange={(e) => setFormulario({ ...formulario, titulo: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Autor"
            value={formulario.autor}
            onChange={(e) => setFormulario({ ...formulario, autor: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Año de publicación"
            value={formulario.año_publicacion}
            onChange={(e) => setFormulario({ ...formulario, año_publicacion: parseInt(e.target.value) })}
            required
          />
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formulario.disponible}
              onChange={(e) => setFormulario({ ...formulario, disponible: e.target.checked })}
            />
            Disponible
          </label>
          <div className="botones-formulario">
            <button type="submit">{libroEditando ? 'Actualizar' : 'Crear'}</button>
            <button type="button" onClick={limpiarFormulario}>Cancelar</button>
          </div>
        </form>
      )}

      <table className="tabla">
        <thead>
          <tr>
            <th>ID</th>
            <th>Título</th>
            <th>Autor</th>
            <th>Año</th>
            <th>Disponible</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {librosFiltrados.map(libro => (
            <tr key={libro.id}>
              <td>{libro.id}</td>
              <td>{libro.titulo}</td>
              <td>{libro.autor}</td>
              <td>{libro.año_publicacion}</td>
              <td>{libro.disponible ? '✓' : '✗'}</td>
              <td>
                <button onClick={() => handleEditar(libro)} className="btn-editar">Editar</button>
                <button onClick={() => handleEliminar(libro.id)} className="btn-eliminar">Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
};

export default Libros;

