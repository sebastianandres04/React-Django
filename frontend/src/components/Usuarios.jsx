import { useState, useEffect } from 'react';
import api from '../services/api';

const Usuarios = ({ mostrarMultas, mostrarBusqueda }) => {
  const [usuarios, setUsuarios] = useState([]);
  const [prestamos, setPrestamos] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [usuarioConsultado, setUsuarioConsultado] = useState(null);
  const [prestamosUsuario, setPrestamosUsuario] = useState([]);
  const [busquedaRut, setBusquedaRut] = useState('');
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const [formulario, setFormulario] = useState({
    nombre: '',
    rut: '',
    cargo: '',
  });

  useEffect(() => {
    cargarUsuarios();
    cargarPrestamos();
  }, []);

  const cargarPrestamos = async () => {
    try {
      const respuesta = await api.get('/prestamos/');
      setPrestamos(respuesta.data);
    } catch (error) {
      console.error('Error al cargar préstamos:', error);
    }
  };

  const cargarUsuarios = async () => {
    try {
      const respuesta = await api.get('/usuarios/');
      setUsuarios(respuesta.data);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensajeExito('');
    
    const datosEnviar = {
      nombre: formulario.nombre.trim(),
      cargo: formulario.cargo,
      rut: formulario.rut.trim() || null,
    };
    
    console.log('Datos a enviar:', datosEnviar);
    
    try {
      if (usuarioEditando) {
        await api.put(`/usuarios/${usuarioEditando.id}/`, datosEnviar);
        setMensajeExito('Usuario actualizado correctamente');
      } else {
        const response = await api.post('/usuarios/', datosEnviar);
        console.log('Respuesta del servidor:', response.data);
        setMensajeExito('Usuario creado correctamente');
      }
      cargarUsuarios();
      limpiarFormulario();
      
      setTimeout(() => setMensajeExito(''), 3000);
    } catch (error) {
      console.error('=== ERROR COMPLETO ===');
      console.error('Error:', error);
      console.error('Error response:', error.response);
      console.error('Error response status:', error.response?.status);
      console.error('Error response data:', error.response?.data);
      console.error('Error response headers:', error.response?.headers);
      console.error('========================');
      
      let errorMessage = 'Error al guardar el usuario. Por favor, intente nuevamente.';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        if (errorData.error) {
          errorMessage = errorData.error;
        }
        else {
          const errores = [];
          
          if (errorData.nombre) {
            const msg = Array.isArray(errorData.nombre) ? errorData.nombre.join(', ') : errorData.nombre;
            errores.push(`Nombre: ${msg}`);
          }
          if (errorData.rut) {
            const msg = Array.isArray(errorData.rut) ? errorData.rut.join(', ') : errorData.rut;
            errores.push(`RUT: ${msg}`);
          }
          if (errorData.cargo) {
            const msg = Array.isArray(errorData.cargo) ? errorData.cargo.join(', ') : errorData.cargo;
            errores.push(`Cargo: ${msg}`);
          }
          if (errorData.detail) {
            errores.push(errorData.detail);
          }
          if (errorData.message) {
            errores.push(errorData.message);
          }
          if (errorData.non_field_errors) {
            const msg = Array.isArray(errorData.non_field_errors) 
              ? errorData.non_field_errors.join(', ') 
              : errorData.non_field_errors;
            errores.push(msg);
          }
          
          if (errores.length > 0) {
            errorMessage = errores.join(' | ');
          } else {
            errorMessage = `Error del servidor: ${JSON.stringify(errorData)}`;
          }
        }
      } else if (error.message) {
        errorMessage = `Error de conexión: ${error.message}`;
      } else if (!error.response) {
        errorMessage = 'No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose.';
      }
      
      setError(errorMessage);
    }
  };

  const handleEditar = (usuario) => {
    setUsuarioEditando(usuario);
    setFormulario({
      nombre: usuario.nombre,
      rut: usuario.rut || '',
      cargo: usuario.cargo,
    });
    setMostrarFormulario(true);
    setError('');
    setMensajeExito('');
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este usuario?')) {
      try {
        await api.delete(`/usuarios/${id}/`);
        cargarUsuarios();
      } catch (error) {
        console.error('Error al eliminar usuario:', error);
      }
    }
  };

  const limpiarFormulario = () => {
    setFormulario({
      nombre: '',
      rut: '',
      cargo: '',
    });
    setUsuarioEditando(null);
    setMostrarFormulario(false);
    setError('');
    setMensajeExito('');
  };

  const consultarUsuario = async () => {
    if (!busquedaRut) {
      alert('Por favor ingrese un RUT de usuario');
      return;
    }
    try {
      const usuarioEncontrado = usuarios.find(u => u.rut === busquedaRut);
      if (!usuarioEncontrado) {
        alert('Usuario no encontrado');
        setUsuarioConsultado(null);
        setPrestamosUsuario([]);
        return;
      }
      setUsuarioConsultado(usuarioEncontrado);
      const prestamosDelUsuario = prestamos.filter(
        p => p.usuario === usuarioEncontrado.id && !p.devuelto
      );
      setPrestamosUsuario(prestamosDelUsuario);
    } catch (error) {
      console.error('Error al consultar usuario:', error);
      alert('Error al consultar usuario');
      setUsuarioConsultado(null);
      setPrestamosUsuario([]);
    }
  };

  const calcularMulta = (prestamo) => {
    if (prestamo.devuelto) return 0;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaDevolucion = new Date(prestamo.fecha_devolucion);
    fechaDevolucion.setHours(0, 0, 0, 0);
    if (fechaDevolucion < hoy) {
      const diasRetraso = Math.floor((hoy - fechaDevolucion) / (1000 * 60 * 60 * 24));
      return diasRetraso * 100; // 100 pesos por día de retraso
    }
    return 0;
  };

  const getTitulo = () => {
    if (mostrarMultas) return 'Usuarios con Multas';
    if (mostrarBusqueda) return 'Buscar Usuario';
    return 'Gestión de Usuarios';
  };

  return (
    <>
      <div className="page-title-container">
        <h1>{getTitulo()}</h1>
      </div>
      <div className="container">

      {mostrarBusqueda && (
        <div className="formulario" style={{ marginBottom: '2rem' }}>
          <h2>Buscar Usuario por RUT</h2>
          <div className="form-group-row">
            <input
              type="text"
              placeholder="RUT del Usuario (ej: 12345678-9)"
              value={busquedaRut}
              onChange={(e) => setBusquedaRut(e.target.value)}
              style={{ marginBottom: 0 }}
            />
            <button type="button" onClick={consultarUsuario} className="btn-buscar" style={{ maxWidth: '200px' }}>
              Buscar
            </button>
          </div>
          {usuarioConsultado && (
            <div className="usuario-consulta-resultado">
              <h3>Datos del Usuario</h3>
              <div className="usuario-datos-grid">
                <div className="usuario-dato-item">
                  <span className="usuario-dato-label">RUT:</span>
                  <span className="usuario-dato-value">{usuarioConsultado.rut || '-'}</span>
                </div>
                <div className="usuario-dato-item">
                  <span className="usuario-dato-label">Nombre:</span>
                  <span className="usuario-dato-value">{usuarioConsultado.nombre}</span>
                </div>
                <div className="usuario-dato-item">
                  <span className="usuario-dato-label">Cargo:</span>
                  <span className="usuario-dato-value">{usuarioConsultado.cargo}</span>
                </div>
              </div>
              {prestamosUsuario.length === 0 ? (
                <p className="texto-destacado-verde" style={{ marginTop: '1.5rem' }}>
                  Este usuario no tiene préstamos activos.
                </p>
              ) : (
                <div style={{ marginTop: '1.5rem' }}>
                  <h4 style={{ color: '#263d56', marginBottom: '1rem' }}>Préstamos Activos ({prestamosUsuario.length})</h4>
                  <table className="tabla" style={{ marginTop: '0.5rem' }}>
                    <thead>
                      <tr>
                        <th>Libro</th>
                        <th>Fecha Préstamo</th>
                        <th>Fecha Devolución</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prestamosUsuario.map(p => (
                        <tr key={p.id}>
                          <td>{p.libro_titulo}</td>
                          <td>{new Date(p.fecha_prestamo).toLocaleDateString()}</td>
                          <td>{p.fecha_devolucion ? new Date(p.fecha_devolucion).toLocaleDateString() : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!mostrarMultas && !mostrarBusqueda && (
        <>
          <div className="controls">
            <button onClick={() => setMostrarFormulario(!mostrarFormulario)}>
              {mostrarFormulario ? 'Ocultar Formulario' : 'Registrar Usuario'}
            </button>
          </div>

          {mostrarFormulario && (
            <form onSubmit={handleSubmit} className="formulario">
              <h2>{usuarioEditando ? 'Editar Usuario' : 'Registrar Usuario'}</h2>
              {error && <div className="error-message" style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#fee', color: '#c2222a', borderRadius: '4px', border: '1px solid #c2222a' }}>{error}</div>}
              {mensajeExito && <div className="success-message" style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#d4edda', color: '#179800', borderRadius: '4px', border: '1px solid #179800' }}>{mensajeExito}</div>}
              <div className="form-group-row">
                <div>
                  <label>Nombre</label>
                  <input
                    type="text"
                    placeholder="Nombre"
                    value={formulario.nombre}
                    onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label>RUT</label>
                  <input
                    type="text"
                    placeholder="RUT (ej: 12345678-9)"
                    value={formulario.rut}
                    onChange={(e) => setFormulario({ ...formulario, rut: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label>Cargo</label>
                  <select
                    value={formulario.cargo}
                    onChange={(e) => setFormulario({ ...formulario, cargo: e.target.value })}
                    required
                  >
                    <option value="">Seleccione un cargo</option>
                    <option value="docente">Docente</option>
                    <option value="alumno">Alumno</option>
                  </select>
                </div>
              </div>
              <div className="botones-formulario">
                <button type="submit">{usuarioEditando ? 'Actualizar' : 'Agregar Usuario'}</button>
                <button type="button" onClick={limpiarFormulario}>Cancelar</button>
              </div>
            </form>
          )}
        </>
      )}

      {!mostrarMultas && (
        <table className="tabla">
        <thead>
          <tr>
            <th>RUT</th>
            <th>Nombre</th>
            <th>Cargo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map(usuario => (
            <tr key={usuario.id}>
              <td>{usuario.rut || '-'}</td>
              <td>{usuario.nombre}</td>
              <td>{usuario.cargo}</td>
              <td>
                <button onClick={() => handleEditar(usuario)} className="btn-editar">Editar</button>
                <button onClick={() => handleEliminar(usuario.id)} className="btn-eliminar">Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
        </table>
      )}

      {mostrarMultas && (
        <>
          {(() => {
            const usuariosConMultas = usuarios
              .map(usuario => {
                const prestamosDelUsuario = prestamos.filter(
                  p => p.usuario === usuario.id && !p.devuelto
                );
                const multaTotal = prestamosDelUsuario.reduce((total, p) => total + calcularMulta(p), 0);
                return { usuario, multaTotal };
              })
              .filter(item => item.multaTotal > 0);

            if (usuariosConMultas.length === 0) {
              return (
                <p className="texto-destacado-verde" style={{ marginTop: '2rem', textAlign: 'center', padding: '2rem' }}>
                  No hay usuarios con multas pendientes.
                </p>
              );
            }

            return (
              <table className="tabla">
                <thead>
                  <tr>
                    <th>RUT</th>
                    <th>Nombre</th>
                    <th>Cargo</th>
                    <th>Monto de Multa</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosConMultas.map(({ usuario, multaTotal }) => (
                    <tr key={usuario.id} className="fila-resaltada">
                      <td>{usuario.rut || '-'}</td>
                      <td>{usuario.nombre}</td>
                      <td>{usuario.cargo}</td>
                      <td style={{ color: '#c2222a', fontWeight: '600' }}>
                        ${multaTotal.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          })()}
        </>
      )}
      </div>
    </>
  );
};

export default Usuarios;

