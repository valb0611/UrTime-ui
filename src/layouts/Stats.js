import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/css/Stats.css';
import Pendings from '../components/pendings';
import SideBar from '../components/sideBar'; 
import NavigationBar from '../components/NavigationBar'; 
import { jwtDecode } from 'jwt-decode';
import UserStats from '../components/UserStats';


const Stats = () => {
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

  return (
    <>
      

      <div className="Stats-wrapper">
        <NavigationBar />
        <div className="Stats-container">
          <SideBar />

          <main className="main-Stats">
            <div className="first-part">
             <UserStats /> 
            </div>

           
             
          </main>
           
        </div>
        
      </div>
    </>
  );
};

export default Stats;
