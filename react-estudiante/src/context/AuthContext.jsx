import { createContext, useState } from 'react';
import { consultar } from '../services/api.js';
import { TOKEN_KEY } from '../services/api.js';
import { esCorreoUTP } from '../core/validadores.js';
export const AuthContext = createContext(null);
const CLAVE = 'campushub-estudiante';

function leerSesion() {
  try {
    const usuario = JSON.parse(localStorage.getItem(CLAVE));
    return usuario?.rol === 'estudiante' && usuario?.id && typeof usuario.nombre === 'string' && localStorage.getItem(TOKEN_KEY)
      ? usuario
      : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  // La función inicial permite conservar la sesión al recargar.
  const [usuario, setUsuario] = useState(leerSesion);

  async function iniciarSesion(correo, password) {
    const limpio = correo.trim().toLowerCase();
    if (!esCorreoUTP(limpio)) return { error: 'Ingresa tu correo institucional @utp.edu.pe.' };
    try {
      const respuesta = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo: limpio, password }) });
      const datos = await respuesta.json();
      if (!respuesta.ok) return { error: datos.error || 'No se pudo iniciar sesión.' };
      if (datos.usuario.rol !== 'estudiante') return { error: 'Este portal es para estudiantes. La administración se realiza en Angular.' };
      localStorage.setItem(CLAVE, JSON.stringify(datos.usuario));
      localStorage.setItem(TOKEN_KEY, datos.token);
      setUsuario(datos.usuario);
      return { usuario: datos.usuario };
    } catch (error) {
      return { error: error.message };
    }
  }

  function cerrarSesion() {
    localStorage.removeItem(CLAVE);
    localStorage.removeItem(TOKEN_KEY);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}
