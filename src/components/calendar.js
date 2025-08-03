import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import '../assets/css/CustomWeekCalendar.css';

dayjs.extend(isoWeek);

const colores = ['#3498db', '#e67e22', '#2ecc71', '#9b59b6', '#f1c40f', '#e74c3c', '#1abc9c'];

const ScheduleCalendar = () => {
  const [fechaSeleccionada, setFechaSeleccionada] = useState(dayjs());
  const [eventos, setEventos] = useState([]);
  const [horarios, setHorarios] = useState([]);

  // Nota: No usamos token en dependencias para evitar cambios en array
  // Se obtiene dentro del useEffect para evitar problemas de sincronización

  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  const obtenerFechasSemana = (fecha) => {
    const inicio = fecha.startOf('isoWeek');
    return Array.from({ length: 7 }, (_, i) => inicio.add(i, 'day'));
  };

  const fechasSemana = obtenerFechasSemana(fechaSeleccionada);

  useEffect(() => {
    const fetchDatos = async () => {
      const token = localStorage.getItem('token');
      console.log('Token en frontend:', token);

      if (!token) {
        console.warn('No token found');
        return;
      }

      try {
        // Obtener horarios del usuario
        const resHorarios = await fetch('http://localhost:3000/horarios/usuario', {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log('Status horarios:', resHorarios.status);
        if (!resHorarios.ok) {
          const errorText = await resHorarios.text();
          throw new Error(`Error horarios: ${resHorarios.status} ${errorText}`);
        }

        const horariosData = await resHorarios.json();
        console.log('Horarios:', horariosData);

        if (!horariosData.length) {
          setHorarios([]);
          setEventos([]);
          return;
        }

        setHorarios(horariosData);

        const inicioSemanaStr = fechaSeleccionada.startOf('isoWeek').format('YYYY-MM-DD');

        // Obtener eventos para cada horario
        const eventosPorHorario = await Promise.all(
          horariosData.map(async (horario) => {
            const resEventos = await fetch(`http://localhost:3000/eventos/horario/${horario.idHorario}?inicioSemana=${inicioSemanaStr}`, {
              headers: { Authorization: `Bearer ${token}` },
            });

            console.log(`Status eventos para horario ${horario.idHorario}:`, resEventos.status);

            if (!resEventos.ok) {
              const errorText = await resEventos.text();
              throw new Error(`Error eventos horario ${horario.idHorario}: ${resEventos.status} ${errorText}`);
            }

            const data = await resEventos.json();
            console.log(`Eventos horario ${horario.idHorario}:`, data);
            return data;
          })
        );

        const eventosUnidos = eventosPorHorario.flat();
        console.log('Eventos combinados:', eventosUnidos);

        
        const eventosExpandibles = eventosUnidos.flatMap((evento) => {
          if (!evento.fijo) return [evento];

          const repeticiones = [];
          const fechaInicio = dayjs(evento.fecha);
          const horario = horarios.find(h => h.idHorario === evento.idHorario);
          const fechaFinHorario = dayjs(horario?.fecha);

          let actual = fechaInicio;

          while (actual.isBefore(fechaFinHorario) || actual.isSame(fechaFinHorario, 'day')) {
            repeticiones.push({
              ...evento,
              fecha: actual.format('YYYY-MM-DD'),
            });

            actual = actual.add(1, 'week');
          }

          return repeticiones;
        });

        setEventos(eventosExpandibles);


      } catch (err) {
        console.error('Error cargando datos:', err);
      }
    };

    fetchDatos();
  }, [fechaSeleccionada]);

  const eventosPorDia = (fecha) => {
  return eventos.filter(evento => {
    const fechaEventoOriginal = dayjs(evento.fecha).startOf('day');
    const fechaActual = dayjs(fecha).startOf('day'); 

    if (evento.fijo) {
      const horario = horarios.find(h => h.idHorario === evento.idHorario);
      if (!horario) return false;

      const fechaFinHorario = dayjs(horario.fecha).endOf('day');

   
      console.log("Evento fijo:", evento.nombre);
      console.log("Fecha evento original:", fechaEventoOriginal.format());
      console.log("Fecha actual evaluada:", fechaActual.format());
      console.log("Fecha fin del horario:", fechaFinHorario.format());

      return (
        fechaActual.isSameOrAfter(fechaEventoOriginal, 'day') &&
        fechaActual.isSameOrBefore(fechaFinHorario, 'day')
      );
    }

    return fechaActual.isSame(fechaEventoOriginal, 'day');
  });
};



  const obtenerColorHorario = (idHorario) => {
    const index = horarios.findIndex(h => h.idHorario === idHorario);
    return colores[index % colores.length];
  };

  const irSemanaAnterior = () => {
    setFechaSeleccionada(prev => prev.subtract(1, 'week'));
  };

  const irSemanaSiguiente = () => {
    setFechaSeleccionada(prev => prev.add(1, 'week'));
  };

  return (
    <div className="semana-calendar-container">
      <div className="semana-calendar-header">
        <button onClick={irSemanaAnterior}>&lt;</button>
        <h3>{`${fechasSemana[0].format('DD MMM')} - ${fechasSemana[6].format('DD MMM YYYY')}`}</h3>
        <button onClick={irSemanaSiguiente}>&gt;</button>
      </div>

      <div className="semana-calendar-grid">
        {fechasSemana.map((fecha, index) => (
          <div key={index} className="dia-semana">
            <div className="dia-header">
              <strong>{diasSemana[index]}</strong><br />
              <span>{fecha.format('DD')}</span>
            </div>
            <ul className="eventos-lista">
              {eventosPorDia(fecha).map((evento, i) => (
                <li
                  key={i}
                  className="evento-item"
                  style={{ backgroundColor: obtenerColorHorario(evento.idHorario) }}
                >
                  <strong>{evento.titulo}</strong><br />
                  <small>
                    {dayjs(`2000-01-01T${evento.horaInicio}`).format('hh:mm a')} - {dayjs(`2000-01-01T${evento.horaFinal}`).format('hh:mm a')}
                  </small>




                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScheduleCalendar;
