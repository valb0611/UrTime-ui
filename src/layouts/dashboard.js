import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/css/Dashboard.css';
import Pendings from '../components/pendings';
import SideBar from '../components/sideBar'; 
import UserStats from '../components/UserStats';
import NavigationBar from '../components/NavigationBar'; 
import { jwtDecode } from 'jwt-decode';


const Dashboard = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [pendientes, setPendientes] = useState([]);

  // Manejar cierre de sesión
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  // Obtener datos del usuario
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
        console.log('Respuesta recibida en Dashboard:', data);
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

  // Medir tiempo de sesión
  useEffect(() => {
  const token = localStorage.getItem('token');
  const startTime = Date.now();

  const intervalo = setInterval(() => {
    const tiempoEnMinutos = Math.floor((Date.now() - startTime) / 60000);
    fetch('http://localhost:3000/estadisticas/registro-sesion', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ tiempo: tiempoEnMinutos }),
  })
    .then(res => res.json())
    .then(data => console.log('Estadísticas registradas:', data))
    .catch(error => console.error('Error al registrar estadísticas:', error));
  }, 60000); // cada minuto

  return () => clearInterval(intervalo);

}, []);



//Estadisticas 


const [stats, setStats] = useState(null);
const [alertMsg, setAlertMsg] = useState('');

  const token = localStorage.getItem('token');
  let idUsuario = null;

  if (token) {
    try {
      const decoded = jwtDecode(token);
      idUsuario = decoded.idUsuario || decoded.id || decoded.userId;
    } catch (error) {
      console.error("Error al decodificar el token:", error);
    }
  }

  useEffect(() => {
    if (!token || !idUsuario) return;

    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:3000/estadisticas/usuario', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        });

        const data = await res.json();
        if (res.ok) {
          setStats(data);
        } else {
          console.warn('Respuesta no exitosa:', data);
          setStats(null);
          setAlertMsg(data.mensaje || 'Error al obtener estadísticas');
        }
      } catch (error) {
        console.error('Error al cargar estadísticas:', error);
        setAlertMsg('No se pudieron obtener las estadísticas.');
        setStats(null);
      }
    };

    fetchStats();
  }, [token, idUsuario]);

  if (alertMsg) return <p className="error">{alertMsg}</p>;
  if (!stats) return <p>Cargando estadísticas...</p>;

  const totalTareas = stats.TareasCreadas || 0;
  const tareasCompletadas = stats.TareasCompletadas || 0;
  const porcentajeCompletadas = totalTareas > 0 ? ((tareasCompletadas / totalTareas) * 100).toFixed(1) : 0;
  const tiempoHoras = stats.tiempoTotal || 0;
  const tiempoFormateado = tiempoHoras > 0 ? (tiempoHoras / 60).toFixed(1):0;


  return (
    <>
      

      <div className="dashboard-wrapper">
        <NavigationBar />
        <div className="dashboard-container">
          <SideBar />

          <main className="main-dashboard">
            <div className="first-part">
              <div className="user-info-card">
                <h2>
                  {usuario
                    ? `Bienvenido, ${usuario.Nombre} ${usuario.Apellido1}`
                    : 'Cargando...'}
                </h2>
                <p>{usuario?.Carrera ? `Carrera: ${usuario.Carrera}` : ''}</p>
                 <div className="stats-text">
                <p><strong>Tiempo total activo:</strong> {tiempoFormateado || 0} horas</p>
                <p><strong>Días activos:</strong> {stats.diasActivos || 0}</p>
                <p><strong>Tareas creadas:</strong> {totalTareas}</p>
                <p><strong>Completadas:</strong> {tareasCompletadas} ({porcentajeCompletadas}%)</p>
                <p><strong>Recordatorios activados:</strong> {stats.recordatoriosEnviados || 0}</p>
                </div>
                    
              </div>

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

export default Dashboard;
