import React, { useState, useEffect } from 'react'; 
import { useNavigate } from 'react-router-dom';
import SideBar from '../components/sideBar';
import NavigationBar from '../components/NavigationBar';
import { jwtDecode } from 'jwt-decode';
import '../assets/css/Programs.css';
import '../assets/css/Pending.css';
import '../assets/css/Schedule.css';
import { FaTrashAlt, FaEdit } from 'react-icons/fa';
import FormNuevoHorario from '../components/FormNuevoHorario';


const Programs = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [horarios, setHorarios] = useState([]);
  const [filteredHorarios, setFilteredHorarios] = useState([]);
  const [alertMsg, setAlertMsg] = useState('');
  const [idHorarioSeleccionado, setIdHorarioSeleccionado] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [horarioSeleccionado, setHorarioSeleccionado] = useState(null);
  const token = localStorage.getItem('token');
  const [filter, setFilter] = useState('fecha');
  const [busqueda, setBusqueda] = useState('');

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

  const sortHorarios = (data, tipo) => {
    const sorted = [...data];
    if (tipo === 'fecha') {
      sorted.sort((a, b) => new Date(a.Fecha) - new Date(b.Fecha));
    }
    return sorted;
  };

  const fetchHorarios = async () => {
    try {
      const res = await fetch(`http://localhost:3000/horarios/${idUsuario}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Error al obtener horarios');
      const data = await res.json();
      const ordenados = sortHorarios(data, filter);
      setHorarios(ordenados);
      setFilteredHorarios(ordenados);
    } catch (error) {
      console.error(error);
      showAlert('Error al cargar horarios');
    }
  };

  useEffect(() => {
    if (token && idUsuario) {
      fetchHorarios();
    }
  }, [token, idUsuario, filter]);

  // Actualiza el filtrado dinámicamente cada vez que cambie la búsqueda o los horarios
  useEffect(() => {
    const filtrados = horarios.filter((h) =>
      h.NombreHorario.toLowerCase().includes(busqueda.toLowerCase()) ||
      h.Fecha.toLowerCase().includes(busqueda.toLowerCase())
    );
    setFilteredHorarios(filtrados);
  }, [busqueda, horarios]);

  const handleEliminar = async (idHorario) => {
    try {
      const res = await fetch(`http://localhost:3000/horarios/${idHorario}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Error al eliminar horario');
      showAlert('Horario eliminado correctamente');
      const actualizados = filteredHorarios.filter(h => h.idHorario !== idHorario);
      setHorarios(actualizados);
      setFilteredHorarios(actualizados);
    } catch (error) {
      console.error(error);
      showAlert('Error al eliminar horario');
    }
  };

  const handleEditar = (horario) => {
    setHorarioSeleccionado({ ...horario });
    setIsModalOpen(true);
  };

  const handleChangeModal = (e) => {
    const { name, value } = e.target;
    setHorarioSeleccionado(prev => ({ ...prev, [name]: value }));
  };

  const handleGuardarCambios = async () => {
    try {
      const res = await fetch(`http://localhost:3000/horarios/${horarioSeleccionado.idHorario}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(horarioSeleccionado),
      });

      if (!res.ok) throw new Error('Error al editar horario');
      showAlert('Horario actualizado correctamente');
      setIsModalOpen(false);

      const nuevas = horarios.map(h =>
        h.idHorario === horarioSeleccionado.idHorario ? horarioSeleccionado : h
      );
      setHorarios(nuevas);
      setFilteredHorarios(sortHorarios(nuevas, filter));
    } catch (error) {
      console.error(error);
      showAlert('Error al editar horario');
    }
  };

  return (
    <div className="Programs-wrapper">
      <NavigationBar />
      <div className="Programs-container">
        <SideBar />
        <main className="main-Programs">
          <div className="first-part">
            <div className="calendar-column">
              <div className="pending-section">
                <div className="pending-header">
                  <h2>Horarios creados</h2>
                  <input
                    type="text"
                    placeholder="Buscar horarios..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="search-bar"
                  />
                </div>

                {alertMsg && <div className="alert">{alertMsg}</div>}

                <div className="programs-grid">
                  {filteredHorarios.length === 0 ? (
                    <div className="no-pendings">No tienes horarios creados</div>
                  ) : (
                    filteredHorarios.map((horario, index) => (
                      <div className="programs-card" key={index}>
                        <h4>{horario.NombreHorario}</h4>
                        <p><strong>Fecha de finalización:</strong> {horario.Fecha}</p>
                        <div className="iconos-fijos">
                          <FaTrashAlt
                            className="icon-trash"
                            title="Eliminar"
                            onClick={() => handleEliminar(horario.idHorario)}
                          />
                          <FaEdit
                            className="icon-edit"
                            title="Editar"
                            onClick={() => handleEditar(horario)}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="formulario-columna-2">
              <FormNuevoHorario
                setIdHorarioSeleccionado={setIdHorarioSeleccionado}
                onHorarioCreado={(nuevo) => setHorarios(prev => [...prev, nuevo])}
              />

            </div>
          </div>
        </main>
      </div>

      {isModalOpen && horarioSeleccionado && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Editar Horario</h3>
            <input
              type="text"
              name="NombreHorario"
              value={horarioSeleccionado.NombreHorario}
              onChange={handleChangeModal}
              placeholder="Nombre del horario"
            />
            <input
              type="date"
              name="Fecha"
              value={horarioSeleccionado.Fecha?.split('T')[0]}
              onChange={handleChangeModal}
            />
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

export default Programs;
