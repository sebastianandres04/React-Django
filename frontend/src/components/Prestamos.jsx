import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';

const Prestamos = () => {
  const location = useLocation();
  const [prestamos, setPrestamos] = useState([]);
  const [libros, setLibros] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formulario, setFormulario] = useState({
    libro: '',
    usuario: '',
    fecha_prestamo: '',
    fecha_devolucion: '',
  });
  const [soloPendientes, setSoloPendientes] = useState(true);
  const [soloPrestados, setSoloPrestados] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

  useEffect(() => {
    cargarDatos();
  }, [location.pathname]);

  const cargarDatos = async () => {
    try {
      const [prestamosRes, librosRes, usuariosRes] = await Promise.all([
        api.get('/prestamos/'),
        api.get('/libros/'),
        api.get('/usuarios/'),
      ]);
      console.log('Préstamos cargados:', prestamosRes.data);
      console.log('Ruta actual:', location.pathname);
      setPrestamos(prestamosRes.data);
      setLibros(librosRes.data);
      setUsuarios(usuariosRes.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  const handleCrearPrestamo = async (e) => {
    e.preventDefault();
    try {
      const data = {
        libro: parseInt(formulario.libro),
        usuario: parseInt(formulario.usuario),
      };
      if (formulario.fecha_prestamo) {
        data.fecha_prestamo = formulario.fecha_prestamo;
      }
      if (formulario.fecha_devolucion) {
        data.fecha_devolucion = formulario.fecha_devolucion;
      }
      await api.post('/prestamos/', data);
      cargarDatos();
      setFormulario({ libro: '', usuario: '', fecha_prestamo: '', fecha_devolucion: '' });
      setMostrarFormulario(false);
    } catch (error) {
      console.error('Error al crear préstamo:', error);
      alert('Error al crear préstamo. El libro podría no estar disponible.');
    }
  };

  const handleDevolver = async (prestamo) => {
    if (window.confirm('¿Marcar este préstamo como devuelto?')) {
      try {
        await api.put(`/prestamos/${prestamo.id}/`, {
          ...prestamo,
          devuelto: true,
        });
        cargarDatos();
      } catch (error) {
        console.error('Error al marcar devolución:', error);
      }
    }
  };

  const librosDisponibles = libros.filter(libro => libro.disponible);
  
  const obtenerEstadoPrestamo = (prestamo) => {
    if (prestamo.devuelto) {
      return { tipo: 'DEVUELTO', texto: 'Devuelto' };
    }
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaDevolucion = new Date(prestamo.fecha_devolucion);
    fechaDevolucion.setHours(0, 0, 0, 0);
    
    if (fechaDevolucion.getTime() === hoy.getTime()) {
      return { tipo: 'HOY', texto: 'HOY' };
    }
    if (fechaDevolucion < hoy) {
      const diasRetraso = Math.floor((hoy - fechaDevolucion) / (1000 * 60 * 60 * 24));
      return { tipo: 'VENCIDO', texto: 'VENCIDO', dias: diasRetraso };
    }
    return { tipo: 'ACTIVO', texto: 'ACTIVO' };
  };

  let prestamosFiltrados = prestamos;
  
  console.log('Total préstamos:', prestamos.length);
  console.log('Ruta:', location.pathname);
  console.log('soloPrestados:', soloPrestados);
  console.log('soloPendientes:', soloPendientes);

  if (location.pathname === '/reportes/libros-prestados') {
    if (soloPrestados) {
      prestamosFiltrados = prestamos.filter(prestamo => !prestamo.devuelto);
    }
  } else {
    if (soloPendientes) {
      prestamosFiltrados = prestamos.filter(prestamo => !prestamo.devuelto);
    }
  }
  
  console.log('Préstamos filtrados:', prestamosFiltrados.length);

  if (location.pathname !== '/reportes/libros-prestados') {
    if (filtroFecha) {
      prestamosFiltrados = prestamosFiltrados.filter(prestamo => {
        const fecha = new Date(prestamo.fecha_prestamo).toLocaleDateString();
        return fecha.includes(filtroFecha);
      });
    }

    if (filtroEstado) {
      prestamosFiltrados = prestamosFiltrados.filter(prestamo => {
        const estado = obtenerEstadoPrestamo(prestamo);
        return estado.tipo === filtroEstado;
      });
    }
  }

  const getTitulo = () => {
    if (location.pathname === '/reportes/libros-prestados') return 'Listar Libros';
    return 'Gestión de Préstamos';
  };

  return (
    <>
      <div className="page-title-container">
        <h1>{getTitulo()}</h1>
      </div>
      <div className="container">

      <div className="controls">
        {location.pathname !== '/reportes/libros-prestados' && (
          <>
            <button onClick={() => setMostrarFormulario(!mostrarFormulario)}>
              {mostrarFormulario ? 'Ocultar Formulario' : 'Nuevo Préstamo'}
            </button>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={soloPendientes}
                onChange={(e) => setSoloPendientes(e.target.checked)}
              />
              Solo pendientes
            </label>
          </>
        )}
        {location.pathname === '/reportes/libros-prestados' && (
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={soloPrestados}
              onChange={(e) => setSoloPrestados(e.target.checked)}
            />
            Mostrar solo libros prestados
          </label>
        )}
      </div>

      {location.pathname !== '/reportes/libros-prestados' && mostrarFormulario && (
        <form onSubmit={handleCrearPrestamo} className="formulario">
          <h2>Registrar Préstamo</h2>
          <div className="form-group-row">
            <div>
              <label>Usuario</label>
              <select
                value={formulario.usuario}
                onChange={(e) => setFormulario({ ...formulario, usuario: e.target.value })}
                required
              >
                <option value="">Seleccione un usuario</option>
                {usuarios.map(usuario => (
                  <option key={usuario.id} value={usuario.id}>
                    {usuario.nombre} ({usuario.cargo})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Libro</label>
              <select
                value={formulario.libro}
                onChange={(e) => setFormulario({ ...formulario, libro: e.target.value })}
                required
              >
                <option value="">Seleccione un libro</option>
                {librosDisponibles.map(libro => (
                  <option key={libro.id} value={libro.id}>
                    {libro.titulo} - {libro.autor}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Fecha Préstamo</label>
              <input
                type="date"
                value={formulario.fecha_prestamo}
                onChange={(e) => setFormulario({ ...formulario, fecha_prestamo: e.target.value })}
              />
            </div>
            <div>
              <label>Fecha Devolución</label>
              <input
                type="date"
                value={formulario.fecha_devolucion}
                onChange={(e) => setFormulario({ ...formulario, fecha_devolucion: e.target.value })}
              />
            </div>
          </div>
          <div className="botones-formulario">
            <button type="submit">Confirmar</button>
            <button type="button" onClick={() => setMostrarFormulario(false)}>Cancelar</button>
          </div>
        </form>
      )}

      {location.pathname !== '/reportes/libros-prestados' && (
        <div className="controls" style={{ marginTop: '1rem' }}>
          <label>
            Filtro por Fecha:
            <input
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              style={{ marginLeft: '0.5rem', padding: '0.5rem', border: '2px solid #a5cef8', borderRadius: '4px' }}
            />
          </label>
          <label>
            Filtro por Estado:
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              style={{ marginLeft: '0.5rem', padding: '0.5rem', border: '2px solid #a5cef8', borderRadius: '4px' }}
            >
              <option value="">Todos</option>
              <option value="ACTIVO">Activo</option>
              <option value="HOY">Hoy</option>
              <option value="VENCIDO">Vencido</option>
              <option value="DEVUELTO">Devuelto</option>
            </select>
          </label>
          <button onClick={() => { setFiltroFecha(''); setFiltroEstado(''); }} className="btn-buscar">
            Limpiar Filtros
          </button>
        </div>
      )}

      <table className="tabla">
        <thead>
          <tr>
            <th>ID</th>
            <th>Libro</th>
            <th>Usuario</th>
            <th>Fecha Préstamo</th>
            <th>Fecha Devolución</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {prestamosFiltrados.length === 0 ? (
            <tr>
              <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                {location.pathname === '/reportes/libros-prestados' 
                  ? 'No hay préstamos registrados.' 
                  : 'No hay préstamos para mostrar.'}
              </td>
            </tr>
          ) : (
            prestamosFiltrados.map(prestamo => {
              const estado = obtenerEstadoPrestamo(prestamo);
              return (
                <tr key={prestamo.id}>
                  <td>{prestamo.id}</td>
                  <td>{prestamo.libro_titulo}</td>
                  <td>{prestamo.usuario_nombre}</td>
                  <td>{new Date(prestamo.fecha_prestamo).toLocaleDateString()}</td>
                  <td>{prestamo.fecha_devolucion ? new Date(prestamo.fecha_devolucion).toLocaleDateString() : '-'}</td>
                  <td>
                    {estado.tipo === 'VENCIDO' && (
                      <span className="estado-vencido">
                        {estado.texto} {estado.dias && <span className="dias-retraso">({estado.dias} días)</span>}
                      </span>
                    )}
                    {(estado.tipo === 'ACTIVO' || estado.tipo === 'HOY') && (
                      <span className="estado-activo">{estado.texto}</span>
                    )}
                    {estado.tipo === 'DEVUELTO' && <span>Devuelto</span>}
                  </td>
                  <td>
                    {!prestamo.devuelto && location.pathname !== '/reportes/libros-prestados' && (
                      <button onClick={() => handleDevolver(prestamo)} className="btn-devolver">
                        Marcar Devolución
                      </button>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      </div>
    </>
  );
};

export default Prestamos;

