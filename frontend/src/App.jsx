import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Libros from './components/Libros';
import Prestamos from './components/Prestamos';
import Usuarios from './components/Usuarios';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function AppContent() {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();

  return (
    <div className="app">
      <div className="app-content-wrapper">
        {isAuthenticated && (
          <aside className="sidebar">
          <div className="sidebar-header">
            <h2>📚 Biblioteca</h2>
          </div>
          <nav className="sidebar-nav">
            <Link 
              to="/prestamos" 
              className={location.pathname === '/prestamos' || location.pathname.startsWith('/prestamos/') ? 'nav-item active' : 'nav-item'}
            >
              Gestión de Préstamos
            </Link>
            
            <Link 
              to="/libros" 
              className={location.pathname === '/libros' || location.pathname === '/' || location.pathname.startsWith('/libros/') ? 'nav-item active' : 'nav-item'}
            >
              Gestión de Libros
            </Link>
            
            <div className="nav-section">

              <Link 
                to="/usuarios" 
                className={location.pathname === '/usuarios' && !location.pathname.includes('buscar') ? 'nav-item active' : 'nav-item'}
              >
                Gestión de Usuarios
              </Link>
              <Link 
                to="/usuarios/buscar" 
                className={location.pathname === '/usuarios/buscar' ? 'nav-item active' : 'nav-item'}
              >
                Buscar Usuario
              </Link>
            </div>
            
            <Link 
              to="/reportes/usuarios-multas" 
              className={location.pathname === '/reportes/usuarios-multas' ? 'nav-item active' : 'nav-item'}
            >
              Multas
            </Link>
          </nav>
          <div className="sidebar-footer">
            <div className="sidebar-user-info">
              <span>👤 {user?.username}</span>
            </div>
            <button onClick={logout} className="sidebar-logout-button">Salir</button>
          </div>
        </aside>
        )}
      
      <main className="main-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Libros />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/libros" 
            element={
              <ProtectedRoute>
                <Libros />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/prestamos" 
            element={
              <ProtectedRoute>
                <Prestamos />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/usuarios" 
            element={
              <ProtectedRoute>
                <Usuarios />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/usuarios/buscar" 
            element={
              <ProtectedRoute>
                <Usuarios mostrarBusqueda={true} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/reportes/usuarios-multas" 
            element={
              <ProtectedRoute>
                <Usuarios mostrarMultas={true} />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
      </div>
      
      {isAuthenticated && user && (
        <footer className="app-footer">
          <div className="footer-content">
            <span className="footer-user">USUARIO: {user.username?.toUpperCase() || 'SISTEMA'}</span>
            <span className="footer-institution">UNIVERSIDAD TECNOLÓGICA DE CHILE - UTCHI</span>
          </div>
        </footer>
      )}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
