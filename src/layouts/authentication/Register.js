import React, { useState } from 'react';
import '../../assets/css/Authentication.css';
import fotoregistro from '../../assets/images/fotoregistro.jpg';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    Nombre: '',
    Apellido1: '',
    Apellido2: '',
    Correo: '',
    Contraseña: '',
    Carrera: '',
    Telefono: ''
  });

  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Lógica especial para el teléfono
    if (name === 'Telefono') {
      const soloNumeros = value.replace(/\D/g, '').slice(0, 8); // Solo 8 dígitos
      setFormData({
        ...formData,
        Telefono: `+506${soloNumeros}`
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || 'Error en el registro');
      }

      alert('✅ Usuario registrado correctamente');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <button className="back-button" onClick={() => navigate('/')}>
        ← Regresar
      </button>

      <div className="register-container">
        <div className="form-container">
          <h1 className="register-title">Registrarse</h1>

          <form className="register-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="nombre">Nombre</label>
              <input type="text" id="nombre" name="Nombre" required onChange={handleChange} />
            </div>

            <div className="form-group dual-input">
              <div className="input-container">
                <label htmlFor="apellido1">Primer Apellido</label>
                <input type="text" id="apellido1" name="Apellido1" required onChange={handleChange} />
              </div>
              <div className="input-container">
                <label htmlFor="apellido2">Segundo Apellido</label>
                <input type="text" id="apellido2" name="Apellido2" onChange={handleChange} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="correo">Correo Electrónico</label>
              <input type="email" id="correo" name="Correo" required onChange={handleChange} />
            </div>

            <div className="form-group">
              <label htmlFor="contraseña">Contraseña</label>
              <input type="password" id="contraseña" name="Contraseña" required onChange={handleChange} />
            </div>

            <div className="form-group dual-input">
              <div className="input-container">
                <label htmlFor="carrera">Carrera</label>
                <select id="carrera" name="Carrera" required onChange={handleChange}>
                  <option value="">Seleccione una carrera</option>
                  <option value="Ingeniería de Software">Ingeniería de Software</option>
                  <option value="Medicina">Medicina</option>
                  <option value="Derecho">Derecho</option>
                  <option value="Administración">Administración</option>
                  <option value="Arquitectura">Arquitectura</option>
                </select>
              </div>

              
              <div className="input-container">
                <label htmlFor="telefono">Teléfono</label>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{
                    padding: '0.5rem',
                    backgroundColor: '#f0f0f0',
                    border: '1px solid #ccc',
                    borderRadius: '5px 0 0 5px'
                  }}>+506</span>
                  <input
                    type="tel"
                    id="telefono"
                    name="Telefono"
                    maxLength="8"
                    pattern="[0-9]{8}"
                    required
                    placeholder="88888888"
                    onChange={handleChange}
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

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="submit-button">Registrarse</button>

            <p className="login-link">
              ¿Ya estás registrado?{' '}
              <span onClick={() => navigate('/login')}>Inicia sesión</span>
            </p>
          </form>
        </div>

        <div className="image-container">
          <img src={fotoregistro} className="register-image" alt="Registro" />
        </div>
      </div>
    </>
  );
};

export default Register;
