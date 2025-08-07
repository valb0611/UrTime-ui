import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { FaTrashAlt, FaEdit, FaCheckCircle } from 'react-icons/fa';
import '.././assets/css/Schedule.css';
import '.././assets/css/Pending.css';


// sessionStorage.removeItem('yaEnvioCorreos')

const Pendings = () => {
  const navigate = useNavigate();
  const [pendientes, setPendientes] = useState([]);
  const [filteredPendientes, setFilteredPendientes] = useState([]);
  const tareasFiltradas = filteredPendientes.filter(t => !t.Estado);
  const [filter, setFilter] = useState('fecha');
  const [alertMsg, setAlertMsg] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tareaSeleccionada, setTareaSeleccionada] = useState(null);
  const [usuario, setUsuario] = useState(null);

  // useRef para evitar múltiples envíos
  const yaEnvioCorreos = useRef(false);

  const token = localStorage.getItem('token');
  let idUsuario = null;

  if (token) {
    try {
      const decoded = jwtDecode(token);
      idUsuario = decoded.idUsuario || decoded.id || decoded.userId;
    } catch (error) {
      console.error("Error decodificando token:", error);
    }
  }

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(''), 3000);
  };




  const sortPendientes = (data, tipo) => {
    const sorted = [...data];
    if (tipo === 'fecha') {
      sorted.sort((a, b) => new Date(a.FechaEntrega) - new Date(b.FechaEntrega));
    } else if (tipo === 'dificultad') {
      const orden = { baja: 1, media: 2, alta: 3 };
      sorted.sort((a, b) => (orden[a.Dificultad?.toLowerCase()] || 99) - (orden[b.Dificultad?.toLowerCase()] || 99));
    }
    return sorted;
  };


  const enviarCorreoRecordatorio = async (tarea) => {
    if (!usuario?.Correo) {
      console.warn('Usuario sin correo registrado');
      return;
    }

    const asunto = `Recordatorio: Tarea "${tarea.Titulo}" vence pronto`;
    const texto = `Hola, recuerda que la tarea "${tarea.Titulo}" tiene fecha límite el ${new Date(tarea.FechaEntrega).toLocaleString()}`;

    try {
      const res = await fetch('http://localhost:3000/email/enviar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          destinatario: usuario.Correo,
          asunto,
          texto,
        }),
      });
      if (!res.ok) throw new Error('Error enviando correo');
      showAlert(`Correo enviado: ${tarea.Titulo}`);
    } catch (error) {
      console.error(error);
      showAlert('Error al enviar correo');
    }
  };

  const handleFilterChange = (e) => {
    setFilter(e.target.value);
    const ordenados = sortPendientes(pendientes, e.target.value);
    setFilteredPendientes(ordenados.filter(t => !t.Estado));
  };

  const handleEliminar = async (idTarea) => {
    try {
      const res = await fetch(`http://localhost:3000/tareas/${idTarea}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Error al eliminar tarea');
      showAlert('Tarea eliminada correctamente');
      setFilteredPendientes(filteredPendientes.filter(t => t.idTarea !== idTarea));
    } catch (error) {
      console.error(error);
      showAlert('Error al eliminar tarea');
    }
  };

  const handleEditar = (tarea) => {
    setTareaSeleccionada({ ...tarea });
    setIsModalOpen(true);
  };

  const handleChangeModal = (e) => {
    const { name, value } = e.target;
    setTareaSeleccionada(prev => ({ ...prev, [name]: value }));
  };

  const handleGuardarCambios = async () => {
    try {
      const res = await fetch(`http://localhost:3000/tareas/${tareaSeleccionada.idTarea}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(tareaSeleccionada),
      });
      if (!res.ok) throw new Error('Error al editar tarea');
      showAlert('Tarea actualizada correctamente');
      setIsModalOpen(false);
      const nuevas = pendientes.map(p =>
        p.idTarea === tareaSeleccionada.idTarea ? tareaSeleccionada : p
      );
      setPendientes(nuevas);
      setFilteredPendientes(sortPendientes(nuevas, filter).filter(t => !t.Estado));
    } catch (error) {
      console.error(error);
      showAlert('Error al editar tarea');
    }
  };

  const marcarComoCompletada = async (idTarea) => {
    try {
      const res = await fetch(`http://localhost:3000/tareas/${idTarea}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ Estado: true }),
      });
      if (!res.ok) throw new Error('Error al marcar como completada');
      showAlert('Tarea marcada como completada');
      const actualizados = pendientes.map(t =>
        t.idTarea === idTarea ? { ...t, Estado: true } : t
      );
      setPendientes(actualizados);
      setFilteredPendientes(sortPendientes(actualizados, filter).filter(t => !t.Estado));
    } catch (error) {
      console.error(error);
      showAlert('Error al actualizar la tarea');
    }
  };


  // 1. Cargar perfil usuario
useEffect(() => {
  const obtenerPerfil = async () => {
    if (!token) return;
    try {
      const res = await fetch('http://localhost:3000/usuarios/perfil', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error('Error al obtener perfil');
      const data = await res.json();
      setUsuario(data.usuario);
    } catch (error) {
      console.error('Error cargando perfil:', error);
    }
  };
  obtenerPerfil();
}, [token]);

// 2. Cargar pendientes (solo con token y idUsuario)
useEffect(() => {
  if (!token) return;

  let idUsuario = null;
  try {
    const decoded = jwtDecode(token);
    idUsuario = decoded.idUsuario || decoded.id || decoded.userId;
  } catch (error) {
    console.error("Error decodificando token:", error);
    return;
  }
  if (!idUsuario) return;

  const obtenerPendientes = async () => {
    try {
      const res = await fetch(`http://localhost:3000/tareas/${idUsuario}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Error al obtener tareas');
      const data = await res.json();

      const ordenados = sortPendientes(data, filter);
      setPendientes(ordenados);
      setFilteredPendientes(ordenados.filter(t => !t.Estado));
    } catch (error) {
      console.error(error);
      showAlert('Error al cargar pendientes');
    }
  };

  obtenerPendientes();
}, [token, filter]);

// 3. Enviar correos (solo una vez, cuando usuario y pendientes estén listos)
useEffect(() => {
  const token = localStorage.getItem('token');
  if (!token) return;

  const usuario = jwtDecode(token);
  const fechaHoy = new Date();
  fechaHoy.setHours(0, 0, 0, 0); // limpiar horas

  const fechaManana = new Date(fechaHoy);
  fechaManana.setDate(fechaHoy.getDate() + 1);

  const fechaHoyTexto = fechaHoy.toDateString();

  const ultimaFechaEnvio = sessionStorage.getItem('fechaEnvioCorreosPendientes');
  if (ultimaFechaEnvio === fechaHoyTexto) return;

  const tareasCercanasAVencer = pendientes.filter((tarea) => {
    const fechaLimite = new Date(tarea.fechaLimite);
    fechaLimite.setHours(0, 0, 0, 0); // quitar horas
    return (
      fechaLimite.getTime() === fechaHoy.getTime() ||
      fechaLimite.getTime() === fechaManana.getTime()
    );
  });

  if (tareasCercanasAVencer.length === 0) {
    console.log("No hay tareas cercanas a vencer hoy o mañana.");
    return;
  }

  const tareasFormateadas = tareasCercanasAVencer.map((tarea) => ({
    idTarea: tarea.idTarea,
    nombre: tarea.nombre,
    descripcion: tarea.descripcion,
    fechaLimite: tarea.fechaLimite,
    completada: tarea.completada,
    idUsuario: tarea.idUsuario
  }));

  fetch('http://localhost:3000/pendientes/enviarRecordatorios', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ pendientes: tareasFormateadas }),
  })
    .then((res) => {
      if (!res.ok) throw new Error('Error al enviar recordatorios');
      return res.json();
    })
    .then((data) => {
      console.log('Correos enviados:', data);
      sessionStorage.setItem('fechaEnvioCorreosPendientes', fechaHoyTexto);
    })
    .catch((err) => {
      console.error('Error al enviar correos:', err);
    });
}, [pendientes]);




  return (
    <div className="pending-section">
      <div className="pending-header">
        <h2>Tus Pendientes</h2>
        <div className="pending-filters">
          <label>Filtrar por: </label>
          <select value={filter} onChange={handleFilterChange} className="search-bar">
            <option value="fecha">Fecha más cercana</option>
            <option value="dificultad">Dificultad</option>
          </select>
        </div>
      </div>

      {alertMsg && <div className="alert">{alertMsg}</div>}

      <div className="pending-list">
        {filteredPendientes.length === 0 ? (
          <div className="no-pendings">No tienes pendientes por ahora</div>
        ) : (
          tareasFiltradas.map((item, index) => (
            <div className="pending-item" key={index}>
              <h4>{item.Titulo}</h4>
              <p>{item.Descripcion}</p>
              <p><strong>Fecha límite:</strong> {item.FechaEntrega}</p>
              <p><strong>Dificultad:</strong> {item.Dificultad}</p>
              <div className="iconos-fijos">
                <FaTrashAlt
                  className="icon-trash"
                  title="Eliminar"
                  onClick={() => handleEliminar(item.idTarea)}
                />
                <FaCheckCircle
                  className="icon-check"
                  title="Marcar como completada"
                  onClick={() => marcarComoCompletada(item.idTarea)}
                  style={{ color: item.Estado ? 'green' : 'gray', cursor: 'pointer' }}
                />
                <FaEdit
                  className="icon-edit"
                  title="Editar"
                  onClick={() => handleEditar(item)}
                />
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && tareaSeleccionada && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Editar Tarea</h3>
            <input
              type="text"
              name="Titulo"
              value={tareaSeleccionada.Titulo}
              onChange={handleChangeModal}
              placeholder="Título"
            />
            <textarea
              name="Descripcion"
              value={tareaSeleccionada.Descripcion}
              onChange={handleChangeModal}
              placeholder="Descripción"
            />
            <input
              type="date"
              name="FechaEntrega"
              value={tareaSeleccionada.FechaEntrega?.split('T')[0]}
              onChange={handleChangeModal}
            />
            <select
              name="Dificultad"
              value={tareaSeleccionada.Dificultad}
              onChange={handleChangeModal}
            >
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
            </select>
            <div className="modal-buttons">
              <button className="button-modal" onClick={() => setIsModalOpen(false)}>Cancelar</button>
              <button className="button-modal" onClick={handleGuardarCambios}>Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pendings;
