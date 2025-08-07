import React, { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import '../assets/css/form.css';

const FormNuevoHorario = ({ setIdHorarioSeleccionado, onHorarioCreado }) => {
  const [idUsuario, setIdUsuario] = useState(null);
  const [nuevoHorario, setNuevoHorario] = useState({
    NombreHorario: '',
    Fecha: ''
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const uid = decoded.idUsuario || decoded.id || decoded.userId;
        setIdUsuario(uid);
      } catch (error) {
        console.error("Error al decodificar token:", error);
      }
    }
  }, [token]);

  const handleCrearHorario = async (e) => {
    e.preventDefault();

    if (!nuevoHorario.NombreHorario || !nuevoHorario.Fecha) {
      alert('Completa todos los campos');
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
      setIdHorarioSeleccionado(creado.idHorario);
      onHorarioCreado && onHorarioCreado(creado);
      setNuevoHorario({ NombreHorario: '', Fecha: '' });
    } catch (error) {
      console.error('Error al crear horario:', error);
      alert('No se pudo crear el horario');
    }
  };

  return (
    <form className="formulario-evento-container-2" onSubmit={handleCrearHorario}>
      <h3>Crear nuevo horario</h3>

      <div className="form-group">
        <label>Nombre del horario:</label>
        <input
          type="text"
          name="NombreHorario"
          value={nuevoHorario.NombreHorario}
          onChange={(e) => setNuevoHorario({ ...nuevoHorario, NombreHorario: e.target.value })}
          required
        />
      </div>

      <div className="form-group">
        <label>Fecha de finalización:</label>
        <input
          type="date"
          name="Fecha"
          value={nuevoHorario.Fecha}
          onChange={(e) => setNuevoHorario({ ...nuevoHorario, Fecha: e.target.value })}
          required
        />
      </div>

      <button type="submit" className="submit-btn">
        Guardar
      </button>
    </form>
  );
};

export default FormNuevoHorario;
