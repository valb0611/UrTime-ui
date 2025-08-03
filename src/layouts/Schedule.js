import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import '.././assets/css/Schedule.css';
import FormEventoTarea from '../components/formularioEventoTarea';
import { jwtDecode } from 'jwt-decode';
import SideBar from '../components/sideBar';
import Pendings from '../components/pendings';
import ScheduleCalendar from '../components/calendar';
import NavigationBar from '../components/NavigationBar'


const AlertCenter = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.alertBox}>
        <p>{message}</p>
        <button onClick={onClose} style={styles.btn}>Cerrar</button>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999
  },
  alertBox: {
    backgroundColor: 'white',
    padding: '20px 30px',
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    maxWidth: '300px',
    textAlign: 'center',
  },
  btn: {
    marginTop: '15px',
    padding: '8px 15px',
    borderRadius: '5px',
    border: 'none',
    backgroundColor: '#012a4a',
    color: 'white',
    cursor: 'pointer',
  }
};

const Schedule = () => {
  const navigate = useNavigate();
  const [pendientes, setPendientes] = useState([]);
  const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date());
  const [alertMsg, setAlertMsg] = useState('');
  const [idHorarioSeleccionado, setIdHorarioSeleccionado] = useState('');


  // Obtener token
  const token = localStorage.getItem('token');

  // Obtener idUsuario decodificando el token
  let idUsuario = null;
  if (token) {
    try {
      const decoded = jwtDecode(token);
      idUsuario = decoded.idUsuario || decoded.id || decoded.userId; // depende cómo lo guardes en el token
    } catch (error) {
      console.error("Error decodificando token:", error);
    }
  }



  // Funciones para mostrar y cerrar alerta
  const showAlert = (msg) => {
    setAlertMsg(msg);
  };

  const closeAlert = () => {
    setAlertMsg('');
  };

  // Cargar pendientes desde backend al montar el componente
  useEffect(() => {
    if (!token || !idUsuario) return;

    const fetchPendientes = async () => {
      try {
        const res = await fetch(`http://localhost:3000/tareas/${idUsuario}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error('Error al obtener tareas');

        const data = await res.json();

        // Mapea datos para mostrar solo título y descripción
        const pendientesFormateados = data.map(tarea => ({
          titulo: tarea.Titulo,
          descripcion: tarea.Descripcion,
        }));

        setPendientes(pendientesFormateados);
      } catch (error) {
        console.error(error);
        showAlert('Error al cargar pendientes');
      }
    };

    fetchPendientes();
  }, [token, idUsuario]);

  const handleFormSubmit = async (data) => {
    if (!token) {
      navigate('/login');
      return;
    }
    if (!idUsuario) {
      showAlert("No se pudo obtener el usuario, por favor vuelve a iniciar sesión.");
      navigate('/login');
      return;
    }

    try {
      if (data.evento.tipo === 'pendiente') {
        const tareaData = {
          idUsuario,
          idHorario: data.idHorario, // ✅ corregido
          ...data.tarea
        };


        const res = await fetch('http://localhost:3000/tareas', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(tareaData),
        });

        if (!res.ok) throw new Error('Error al crear tarea');
        const respuesta = await res.json();
        console.log('Tarea creada:', respuesta);
        setPendientes(prev => [...prev, { titulo: tareaData.Titulo, descripcion: tareaData.Descripcion }]);
        showAlert('Tarea creada con éxito');
      } else {
        const eventoData = {
          idHorario: data.idHorario, 
          ...data.evento,
        };


        const res = await fetch('http://localhost:3000/eventos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(eventoData),
        });

        if (!res.ok) throw new Error('Error al crear evento');
        const respuesta = await res.json();
        console.log('Evento creado:', respuesta);
        showAlert('Evento creado con éxito');
      }
    } catch (error) {
      console.error(error);
      showAlert('Error al enviar datos al servidor');
    }
  };

  return (
    <>
       

      <div className="schedule-wrapper">
        <NavigationBar />
        <div className="schedule-container">
         <SideBar/>

          <main className="main-schedule">
            <div className="first-part">
                <div className="calendar-column">
                   <ScheduleCalendar idHorario={idHorarioSeleccionado} />

                    <Pendings />
                </div>

                <div className="formulario-columna">
                   <FormEventoTarea
                  onSubmit={handleFormSubmit}
                  idHorarioSeleccionado={idHorarioSeleccionado}
                  setIdHorarioSeleccionado={setIdHorarioSeleccionado}
                />
                </div>
            </div>
          </main>
        </div>
      </div>

      <AlertCenter message={alertMsg} onClose={closeAlert} />
    </>
  );
};

export default Schedule;
