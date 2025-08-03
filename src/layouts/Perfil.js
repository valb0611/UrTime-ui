import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/css/Perfil.css';

const Perfil = () => {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState({
    Nombre: '',
    Apellido1: '',
    Apellido2: '',
    Correo: '',
    Carrera: '',
    Telefono: '', // ✅ agregado
  });

  const [formData, setFormData] = useState({
    Nombre: '',
    Apellido1: '',
    Apellido2: '',
    Correo: '',
    Carrera: '',
    Telefono: '', // ✅ agregado
  });

  const [passwords, setPasswords] = useState({
    actual: '',
    nueva: '',
    confirmar: '',
  });

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    const fetchPerfil = async () => {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/login');

      try {
        const response = await fetch('http://localhost:3000/usuarios/perfil', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) throw new Error('Error al obtener perfil');

        const data = await response.json();
        setUsuario(data.usuario);
        setFormData({
          Nombre: data.usuario.Nombre,
          Apellido1: data.usuario.Apellido1,
          Apellido2: data.usuario.Apellido2,
          Correo: data.usuario.Correo,
          Carrera: data.usuario.Carrera,
          Telefono: data.usuario.Telefono?.replace(/^(\+506)/, '') || '',
        });
      } catch (err) {
        navigate('/login');
      }
    };

    fetchPerfil();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'Telefono') {
      const onlyNums = value.replace(/\D/g, '');
      if (onlyNums.length <= 8) {
        setFormData({ ...formData, Telefono: onlyNums });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleSubmitPerfil = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    const token = localStorage.getItem('token');
    if (!token) return navigate('/login');

    try {
      const telefonoConPrefijo = formData.Telefono ? `+506${formData.Telefono}` : '';

      const response = await fetch('http://localhost:3000/usuarios/perfil', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...formData, Telefono: telefonoConPrefijo }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'Error al actualizar perfil');

      setMensaje('Perfil actualizado correctamente');
      setUsuario(formData);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmitPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    const { actual, nueva, confirmar } = passwords;
    if (nueva !== confirmar) {
      setError('La nueva contraseña y la confirmación no coinciden.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) return navigate('/login');

    try {
      const response = await fetch('http://localhost:3000/usuarios/cambiar-contrasena', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ actual, nueva }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.mensaje || 'Error al cambiar contraseña');

      setMensaje('Contraseña cambiada correctamente');
      setPasswords({ actual: '', nueva: '', confirmar: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <button className="back-button" onClick={() => navigate('/dashboard')}>
        ← Volver
      </button>

      <button
        className="logout-button-outer-profile"
        onClick={() => {
          localStorage.removeItem('token');
          navigate('/login');
        }}
      >
        Cerrar Sesión
      </button>

      <div className="perfil-container">
        <div className="form-container">
          <h1 className="perfil-title">Perfil de Usuario</h1>

          <div className="perfil-forms-row">
            {/* Formulario de datos */}
            <form className="perfil-form" onSubmit={handleSubmitPerfil}>
              <div className="form-group">
                <label htmlFor="Nombre">Nombre</label>
                <input
                  type="text"
                  id="Nombre"
                  name="Nombre"
                  value={formData.Nombre}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group dual-input">
                <div className="input-container">
                  <label htmlFor="Apellido1">Primer Apellido</label>
                  <input
                    type="text"
                    id="Apellido1"
                    name="Apellido1"
                    value={formData.Apellido1}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="input-container">
                  <label htmlFor="Apellido2">Segundo Apellido</label>
                  <input
                    type="text"
                    id="Apellido2"
                    name="Apellido2"
                    value={formData.Apellido2}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="Correo">Correo Electrónico</label>
                <input
                  type="email"
                  id="Correo"
                  name="Correo"
                  value={formData.Correo}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group dual-input">
              <div className="input-container">
                <label htmlFor="Carrera">Carrera</label>
                <select
                  id="Carrera"
                  name="Carrera"
                  value={formData.Carrera}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccione una carrera</option>
                  <option value="Ingeniería de Software">Ingeniería de Software</option>
                  <option value="Medicina">Medicina</option>
                  <option value="Derecho">Derecho</option>
                  <option value="Administración">Administración</option>
                  <option value="Arquitectura">Arquitectura</option>
                </select>
              </div>

              {/* ✅ Campo de Teléfono */}
              <div className="input-container">
                <label htmlFor="Telefono">Teléfono</label>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{
                    padding: '0.5rem',
                    backgroundColor: '#f0f0f0',
                    border: '1px solid #ccc',
                    borderRadius: '5px 0 0 5px'
                  }}>+506</span>
                  <input
                    type="text"
                    id="Telefono"
                    name="Telefono"
                    value={formData.Telefono}
                    onChange={handleChange}
                    pattern="\d{8}"
                    maxLength={8}
                    required
                    placeholder="88888888"
                    title="Debe contener 8 dígitos"
                    style={{
                      border: '1px solid #ccc',
                      borderLeft: 'none',
                      borderRadius: '0 5px 5px 0',
                      padding: '0.5rem',
                      width: '100%'
                    }}
                  />
                </div>
              </div>
              </div>
              

              <button type="submit" className="submit-button">Guardar Cambios</button>
            </form>

            {/* Formulario de contraseña */}
            <form className="perfil-form" onSubmit={handleSubmitPassword}>
              <h2 className="perfil-subtitle">Cambiar Contraseña</h2>

              <div className="form-group">
                <label htmlFor="actual">Contraseña Actual</label>
                <input
                  type="password"
                  id="actual"
                  name="actual"
                  value={passwords.actual}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="nueva">Nueva Contraseña</label>
                <input
                  type="password"
                  id="nueva"
                  name="nueva"
                  value={passwords.nueva}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmar">Confirmar Nueva Contraseña</label>
                <input
                  type="password"
                  id="confirmar"
                  name="confirmar"
                  value={passwords.confirmar}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <button type="submit" className="submit-button">Cambiar Contraseña</button>
            </form>
          </div>

          {/* Mensajes */}
          {error && <p className="error-message">{error}</p>}
          {mensaje && <p className="success-message">{mensaje}</p>}
        </div>
      </div>
    </>
  );
};

export default Perfil;
