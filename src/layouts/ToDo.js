import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SideBar from '../components/sideBar'; 
import NavigationBar from '../components/NavigationBar'; 
import { jwtDecode } from 'jwt-decode';
import { FaTrashAlt, FaEdit, FaCheckCircle  } from 'react-icons/fa';
import '../assets/css/Dashboard.css';
import '../assets/css/Pending.css';
import '../assets/css/Schedule.css';
import FormEventoTarea from '../components/formularioEventoTarea';


const Dashboard = () => {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [pendientes, setPendientes] = useState([]);
    const [filteredPendientes, setFilteredPendientes] = useState([]);
    const tareasFiltradas = filteredPendientes.filter(t => !t.Estado);
    const tareasCompletadas = filteredPendientes.filter(t => t.Estado);
    const [filter, setFilter] = useState('fecha');
    const [alertMsg, setAlertMsg] = useState('');
    const [idHorarioSeleccionado, setIdHorarioSeleccionado] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [tareaSeleccionada, setTareaSeleccionada] = useState(null);
    const token = localStorage.getItem('token');
    let idUsuario = null;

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

    useEffect(() => {
    if (!token || !idUsuario) return;

    const fetchPendientes = async () => {
        try {
        const res = await fetch(`http://localhost:3000/tareas/${idUsuario}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Error al obtener tareas');
        const data = await res.json();
        const ordenados = sortPendientes(data, filter);
        setPendientes(ordenados);
        setFilteredPendientes(ordenados);
        } catch (error) {
        console.error(error);
        showAlert('Error al cargar pendientes');
        }
    };

    fetchPendientes();
    }, [token, idUsuario, filter]);

    const handleFilterChange = (e) => {
    setFilter(e.target.value);
    const ordenados = sortPendientes(pendientes, e.target.value);
    setFilteredPendientes(ordenados);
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
        setFilteredPendientes(sortPendientes(nuevas, filter));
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
        body: JSON.stringify({ Estado: true }),  // 👈 CORREGIDO
    });

    if (!res.ok) throw new Error('Error al marcar como completada');

    showAlert('Tarea marcada como completada');

    const actualizados = pendientes.map(t =>
        t.idTarea === idTarea ? { ...t, Estado: true } : t
    );
    setPendientes(actualizados);
    setFilteredPendientes(sortPendientes(actualizados, filter));
    } catch (error) {
    console.error(error);
    showAlert('Error al actualizar la tarea');
    }
    };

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
    
        <div className="dashboard-wrapper">
        <NavigationBar />
            <div className="dashboard-container">
                <SideBar/>
                <main className="main-dashboard">
                    <div className="first-part">
                        <div className="calendar-column">
                           <div className="pending-section">
                            <div className="pending-header">
                            <h2>Todas tus Tareas</h2>
                            <div className="pending-filters">
                                <label>Filtrar por: </label>
                                <select value={filter} onChange={handleFilterChange}>
                                <option value="fecha">Fecha más cercana</option>
                                <option value="dificultad">Dificultad</option>
                                </select>
                            </div>
                            </div>
                    
                            {alertMsg && <div className="alert">{alertMsg}</div>}
                    
                            <div className="pending-list">
                            {filteredPendientes.length === 0 ? (
                                <div className="no-pendings">No tienes tareas por ahora</div>
                            ) : (
                                filteredPendientes.map((item, index) => (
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

                            <div className="pending-section">
                                <div className="pending-header">
                                <h2>Tareas Pendientes</h2>
                                <div className="pending-filters">
                                    <label>Filtrar por: </label>
                                    <select value={filter} onChange={handleFilterChange}>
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

                            <div className="pending-section">
                                <div className="pending-header">
                                <h2>Tareas Completadas </h2>
                                <div className="pending-filters">
                                    <label>Filtrar por: </label>
                                    <select value={filter} onChange={handleFilterChange}>
                                    <option value="fecha">Fecha más cercana</option>
                                    <option value="dificultad">Dificultad</option>
                                    </select>
                                </div>
                                </div>
                        
                                {alertMsg && <div className="alert">{alertMsg}</div>}
                        
                                <div className="pending-list">
                                {filteredPendientes.length === 0 ? (
                                    <div className="no-pendings">No tienes tares completadas por ahora</div>
                                ) : (
                                    tareasCompletadas.map((item, index) => (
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




    </>
    );
};

export default Dashboard;
