import React, { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import '../assets/css/form.css';

const FormEventoTarea = ({ onSubmit, idHorarioSeleccionado, setIdHorarioSeleccionado }) => {
  const token = localStorage.getItem('token');
  const [idUsuario, setIdUsuario] = useState(null);
  const [horarios, setHorarios] = useState([]);
  const [mostrarPopup, setMostrarPopup] = useState(false);
  const [nuevoHorario, setNuevoHorario] = useState({
    NombreHorario: '',
    Fecha: ''
  });

  const [evento, setEvento] = useState({
    tipo: '',
    titulo: '',
    descripcion: '',
    fecha: '',
    horaInicio: '',
    horaFinal: '',
    esFijo: false,
    diaRepeticion: '',
    idHorario: '',
  });

  const [tarea, setTarea] = useState({
    Titulo: '',
    Descripcion: '',
    FechaEntrega: '',
    Dificultad: '',
    Recordatorio: false,
  });

  useEffect(() => {
    if (token) {
      const decoded = jwtDecode(token);
      const uid = decoded.idUsuario || decoded.id || decoded.userId;
      setIdUsuario(uid);
      obtenerHorarios(uid);
    }
  }, [token]);

      const obtenerHorarios = async (id) => {
        try {
          const res = await fetch('http://localhost:3000/horarios/usuario', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
      });
      const data = await res.json();
      setHorarios(data);
      if (data.length > 0 && !idHorarioSeleccionado) {
        setIdHorarioSeleccionado(data[0].idHorario);
      }
    } catch (error) {
      console.error('Error al obtener horarios:', error);
    }
  };

  const handleEventoChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEvento({
      ...evento,
      [name]: type === 'checkbox' ? checked : value,
    });

    if (name === 'tipo' && value !== 'pendiente') {
      setTarea({
        Titulo: '',
        Descripcion: '',
        FechaEntrega: '',
        Dificultad: '',
        Recordatorio: false,
      });
    }
  };

  const handleTareaChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTarea({
      ...tarea,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!idHorarioSeleccionado) {
      alert('Por favor selecciona o crea un horario.');
      return;
    }

    if (evento.tipo === 'pendiente') {
      onSubmit({
        evento: { tipo: evento.tipo },
        tarea,
        idHorario: idHorarioSeleccionado,
        idUsuario
      });
    } else {
      onSubmit({
        evento,
        idHorario: idHorarioSeleccionado
      });
    }
  };

  const handleCrearHorario = async () => {
    if (!nuevoHorario.NombreHorario || !nuevoHorario.Fecha) {
      alert('Completa los campos del nuevo horario.');
      return;
    }

    try {
      const res = await fetch('http://localhost:3000/horarios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...nuevoHorario,
          idUsuario
        })
      });

      if (!res.ok) throw new Error('Error al crear horario');
      const creado = await res.json();

      setHorarios(prev => [...prev, creado]);
      setIdHorarioSeleccionado(creado.idHorario);
      setNuevoHorario({ NombreHorario: '', Fecha: '' });
      setMostrarPopup(false);
    } catch (error) {
      console.error('Error al crear horario:', error);
      alert('Error al crear el horario');
    }
  };

  return (
    <>
      <form className="formulario-evento-container" onSubmit={handleSubmit}>
        <h3>{evento.tipo === 'pendiente' ? 'Crear Tarea' : 'Crear Evento'}</h3>

        <div className="form-group">
          <label>Horario:</label>
         <select
            name="idHorario"
            value={evento.idHorario}
            onChange={handleEventoChange}
            required
          >
            <option value="">Seleccionar horario</option>
            {horarios.map((h) => (
              <option key={h.idHorario} value={h.idHorario}>
                {h.NombreHorario}
              </option>
            ))}
          </select>

          <button type="button" onClick={() => setMostrarPopup(true)} className="submit-btn" style={{ marginTop: '5px' }}>
            + Crear nuevo horario
          </button>
        </div>

        <div className="form-group">
          <label>Tipo:</label>
          <select name="tipo" value={evento.tipo} onChange={handleEventoChange} required>
            <option value="">Seleccionar tipo</option>
            <option value="clase">Clase</option>
            <option value="pendiente">Pendiente</option>
            <option value="ocio">Ocio</option>
            <option value="amigos">Amigos</option>
            <option value="deporte">Deporte</option>
            <option value="espiritual">Espiritual</option>
            <option value="salud">Salud</option>
            <option value="descanso">Descanso</option>
            <option value="otro">Otro</option>
          </select>
        </div>

        {/* EVENTO */}
        {evento.tipo !== 'pendiente' && (
          <>
            <div className="switch-group">
              <span className="switch-label">¿Es un evento fijo?</span>
              <label className="form-switch">
                <input type="checkbox" name="esFijo" checked={evento.esFijo} onChange={handleEventoChange} />
                <span className="switch-slider"></span>
              </label>
            </div>

            {evento.esFijo && (
              <div className="form-group">
                <label>Día de repetición:</label>
                <select name="diaRepeticion" value={evento.diaRepeticion} onChange={handleEventoChange}>
                  <option value="">Seleccionar día</option>
                  <option value="lunes">Lunes</option>
                  <option value="martes">Martes</option>
                  <option value="miercoles">Miércoles</option>
                  <option value="jueves">Jueves</option>
                  <option value="viernes">Viernes</option>
                  <option value="sábado">Sábado</option>
                  <option value="domingo">Domingo</option>
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Título:</label>
              <input name="titulo" value={evento.titulo} onChange={handleEventoChange} required />
            </div>

            <div className="form-group">
              <label>Descripción:</label>
              <textarea name="descripcion" value={evento.descripcion} onChange={handleEventoChange} />
            </div>

            {!evento.esFijo && (
              <div className="form-group">
                <label>Fecha:</label>
                <input type="date" name="fecha" value={evento.fecha} onChange={handleEventoChange} />
              </div>
            )}

            <div className="form-group">
              <label>Hora Inicio:</label>
              <input type="time" name="horaInicio" value={evento.horaInicio} onChange={handleEventoChange} />
            </div>

            <div className="form-group">
              <label>Hora Final:</label>
              <input type="time" name="horaFinal" value={evento.horaFinal} onChange={handleEventoChange} />
            </div>
          </>
        )}

        {/* TAREA */}
        {evento.tipo === 'pendiente' && (
          <>
            <div className="form-group">
              <label>Título Tarea:</label>
              <input name="Titulo" value={tarea.Titulo} onChange={handleTareaChange} required />
            </div>

            <div className="form-group">
              <label>Descripción Tarea:</label>
              <textarea name="Descripcion" value={tarea.Descripcion} onChange={handleTareaChange} />
            </div>

            <div className="form-group">
              <label>Fecha de Entrega:</label>
              <input type="date" name="FechaEntrega" value={tarea.FechaEntrega} onChange={handleTareaChange} required />
            </div>

            <div className="form-group">
              <label>Dificultad:</label>
              <select name="Dificultad" value={tarea.Dificultad} onChange={handleTareaChange} required>
                <option value="">Seleccionar dificultad</option>
                <option value="fácil">Fácil</option>
                <option value="media">Media</option>
                <option value="difícil">Difícil</option>
              </select>
            </div>

            <div className="switch-group">
              <span className="switch-label">¿Deseas recordatorio?</span>
              <label className="form-switch">
                <input type="checkbox" name="Recordatorio"  id="Recordatorio" checked={tarea.Recordatorio} onChange={handleTareaChange} />
                <span className="switch-slider"></span>
              </label>
            </div>
            
          </>
        )}

        <button type="submit" className="submit-btn">
          Guardar
        </button>
      </form>

      {/* Popup para nuevo horario */}
      {mostrarPopup && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.4)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#fff',
            padding: '30px',
            borderRadius: '12px',
            width: '300px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <h4>Nuevo Horario</h4>
            <input
              type="text"
              placeholder="Nombre del horario"
              value={nuevoHorario.NombreHorario}
              onChange={(e) => setNuevoHorario({ ...nuevoHorario, NombreHorario: e.target.value })}
            />
            <input
              type="date"
              value={nuevoHorario.Fecha}
              onChange={(e) => setNuevoHorario({ ...nuevoHorario, Fecha: e.target.value })}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
              <button onClick={() => setMostrarPopup(false)}>Cancelar</button>
              <button onClick={handleCrearHorario} style={{ backgroundColor: '#012a4a', color: 'white' }}>Crear</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FormEventoTarea;
