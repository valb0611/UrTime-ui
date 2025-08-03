import React, { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import '../assets/css/UserStats.css';

const UserStats = () => {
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


  // Simular distribución de tareas completadas por día activo
let tareasPorDiaSimuladas = [];

if (tareasCompletadas > 0 && stats.diasActivos > 0) {
  const promedio = Math.floor(tareasCompletadas / stats.diasActivos);
  const hoy = new Date();

  for (let i = 0; i < stats.diasActivos; i++) {
    const fecha = new Date(hoy);
    fecha.setDate(hoy.getDate() - i);
    const fechaStr = fecha.toISOString().split('T')[0];

    tareasPorDiaSimuladas.unshift({
      fecha: fechaStr,
      completadas: promedio,
    });
  }

  // Ajustar el total sumando las que faltan si hay redondeo
  const faltantes = tareasCompletadas - (promedio * stats.diasActivos);
  for (let j = 0; j < faltantes; j++) {
    tareasPorDiaSimuladas[stats.diasActivos - 1 - j].completadas += 1;
  }
}


  return (
  <div className='stats-component'> 

   
    <div className="stats-container">
      <div className="stats-header">
      <h2>Estadísticas de Uso</h2>
      </div>
      <div className="stats-section">
      <div className="stats-text">
      <p><strong>Tiempo total activo:</strong> {tiempoFormateado || 0} horas</p>
      <p><strong>Días activos:</strong> {stats.diasActivos || 0}</p>
      <p><strong>Tareas creadas:</strong> {totalTareas}</p>
      <p><strong>Completadas:</strong> {tareasCompletadas} ({porcentajeCompletadas}%)</p>
      <p><strong>Recordatorios activados:</strong> {stats.recordatoriosEnviados || 0}</p>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={[
          { name: 'Tareas', value: totalTareas },
          { name: 'Completadas', value: tareasCompletadas },
          { name: 'Recordatorios', value: stats.recordatoriosEnviados || 0 },
        ]}>

          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#012a4a" />
        </BarChart>
      </ResponsiveContainer>
      </div>
      </div>

      <div className="stats-container">
      <div className="stats-header">
        <h2>Tareas completadas por día</h2>
        </div>
          {tareasPorDiaSimuladas.length > 0 && (
          <div className="stats-section">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={tareasPorDiaSimuladas}>
                <XAxis dataKey="fecha" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="completadas" stroke="#012a4a" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      
    </div>
      
      
    </div>
 
    
  );
};

export default UserStats;
