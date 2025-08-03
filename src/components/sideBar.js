import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/css/Dashboard.css';

const SideBar = () => {
  const navigate = useNavigate();
 useEffect(() => {
  const token = localStorage.getItem('token');

  if (!token) {
    navigate('/login');
    return;
  }
  
}, []);


  return (
    <>
          <aside className="sidebar">
            <div className="sidebar-buttons">
              <button className="sidebar-btn" onClick={() => navigate('/dashboard')}>Inicio</button>
              <button className="sidebar-btn" onClick={() => navigate('/schedule')}>Calendario</button>
              <button className="sidebar-btn" onClick={() => navigate('/studymode')}>Modo Estudio</button>
              <button className="sidebar-btn" onClick={() => navigate('/toDo')}>Tareas</button>
              <button className="sidebar-btn" onClick={() => navigate('/programas')}>Horarios</button>
              <button className="sidebar-btn" onClick={() => navigate('/stats')}>Estadísticas</button>
              <button className="sidebar-btn" onClick={() => navigate('/bienestar')}>Tu Bienestar</button>
              <button className="sidebar-btn" onClick={() => navigate('/perfil')}>Perfil</button>

              
            </div>
          </aside>
    </>
  );
};

export default SideBar ;
