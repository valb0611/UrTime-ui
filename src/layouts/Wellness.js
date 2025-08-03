import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/css/WellNess.css';
import SideBar from '../components/sideBar';
import NavigationBar from '../components/NavigationBar';
import { jwtDecode } from 'jwt-decode';
import WellnessResources from '../components/WellNessResources';

const WellNess = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    fetch('http://localhost:3000/usuarios/perfil', {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data.mensaje) {
          handleLogout();
        } else {
          setUsuario(data.usuario || data);
        }
      })
      .catch(() => {
        handleLogout();
      });
  }, []);

  return (
    <>
      <div className="WellNess-wrapper">
        <NavigationBar />
        <div className="WellNess-container">
          <SideBar />

          <main className="main-WellNess">
            <div className="first-part">
                <div className="user-info-card">
                <h2>
                    {usuario
                    ? `Hola, ${usuario.Nombre}, tu bienestar es importante`
                    : 'Cargando...'}
                </h2>
                <p>Encuentra aquí recursos para cuidar tu salud mental y emocional.</p>
                </div>

            </div>
             <div className="wellness-section">

            
                <div className="wellness-header">
                    <h2>Tu Bienestar</h2>
                </div>
                <div className="wellness-resources">
                <div className="resource-card">
                    <h3>Atención Psicológica</h3>
                    <p>Solicita una cita con profesionales que pueden ayudarte a gestionar el estrés, la ansiedad o cualquier malestar emocional.</p>
                </div>

                <div className="resource-card">
                    <h3>Tips de Autocuidado</h3>
                    <ul>
                    <li>🌿 Duerme al menos 7-8 horas</li>
                    <li>💧 Hidrátate adecuadamente</li>
                    <li>📵 Haz pausas digitales</li>
                    <li>🏃‍♀️ Realiza actividad física</li>
                    </ul>
                </div>

                <div className="resource-card">
                    <h3>Materiales de Apoyo</h3>
                    <p>Accede a guías, videos y artículos sobre manejo emocional, estudio consciente y equilibrio vida-académica.</p>
                </div>

                <div className="resource-card">
                    <h3>Contacto Bienestar Estudiantil</h3>
                    <p>Recuerda revisar la parte de contactos de bienestar de tu universidad.</p>
                </div>
                </div>
             </div>

                <WellnessResources />

          </main>
        </div>
      </div>
    </>
  );
};

export default WellNess;
