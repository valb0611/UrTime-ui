import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/css/Dashboard.css';
import Pendings from '../components/pendings';
import SideBar from '../components/sideBar'; 
import PomodoroTimer from '../components/PomodoroTimer';
import NavigationBar from '../components/NavigationBar'

const StudyMode = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [pendientes, setPendientes] = useState([]);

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

  // Obtener datos del usuario desde el backend
  fetch('http://localhost:3000/usuarios/perfil', {
    headers: {
      Authorization: `Bearer ${token}`,
    }
  })
    .then(res => res.json())
    .then(data => {
      console.log('🧪 Respuesta recibida en Dashboard:', data);

      if (data.mensaje) {
        // Token inválido u otro error
        handleLogout();
      } else {
        // Usa data.usuario si existe, si no, usa data directamente
        setUsuario(data.usuario || data);
      }
    })
    .catch(() => {
      handleLogout();
    });
 
}, []);


  return (
    <>

      <div className="dashboard-wrapper">
        <NavigationBar />
        <div className="dashboard-container">
          <SideBar/>

          <main className="main-dashboard">
            <div className="first-part">
              <PomodoroTimer/>

              <div className="quick-access-cards">
                <div className="access-card">Calendario</div>
                <div className="access-card">Resumen</div>
                <div className="access-card">Notas</div>
              </div>
            </div>

            <Pendings />
          </main>
        </div>
      </div>
    </>
  );
};

export default StudyMode;
