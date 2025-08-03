import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../assets/css/Authentication.css'; 
import fotologin from '../../assets/images/fotologin.jpg'; 

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    Correo: '',
    Contraseña: '',
  });

  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || 'Error al iniciar sesión');
      }

      // Guardar token en localStorage
      localStorage.setItem('token', data.token);

      alert('✅ Inicio de sesión exitoso');
      navigate('/dashboard'); // O a la página que quieras proteger
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <button className="back-button" onClick={() => navigate('/')}>
        ←  Regresar
      </button>

      <div className="register-container">
        <div className="image-container">
          <img src={fotologin} className="register-image" alt="Login" />
        </div>

        <div className="form-container">
          <h1 className="register-title">Iniciar Sesión</h1>
          <form className="register-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="correo">Correo Electrónico</label>
              <input
                type="email"
                id="correo"
                name="Correo"
                required
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contraseña">Contraseña</label>
              <input
                type="password"
                id="contraseña"
                name="Contraseña"
                required
                onChange={handleChange}
              />
            </div>

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="submit-button">Iniciar Sesión</button>

            <p className="login-link">
              ¿No tienes cuenta?{' '}
              <span onClick={() => navigate('/register')}>Regístrate</span>
            </p>
          </form>
        </div>
      </div>
    </>
  );
};

export default Login;
