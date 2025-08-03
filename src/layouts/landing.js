import React from 'react';
import '../assets/css/LandingPage.css'; 
import estudianteImg from '../assets/images/mujer.png'; 
import { useNavigate } from 'react-router-dom'; 
import { Link } from 'react-router-dom';



function LandingPage() {

 const navigate = useNavigate();
 

  return (
    <div className="body-main">
    <div className="main-top">

    </div>
    <div className="main-wrapper">
      
      
      {/* Contenido central */}
      <div className="center-content">
        <div className="welcome-panel">
          <h1>BIENVENIDO A LA PLATAFORMA UNIVERSITARIA</h1>
          <p>Tu espacio integral para aprendizaje, conexión y crecimiento académico</p>
        </div>
        
        <div className="events-panel">
          <div className="events"> 
            <h2>CREA TUS HORARIOS:</h2>
            <p>¡Personaliza tus horarios de 
            estudio y de clases!</p>
          </div>
          <div className="events"> 
            <h2>ORGANIZA TAREAS</h2>
            <p>Agrega tus tareas pendientes y recibe recordatorios.</p>
          </div>
          <div className="events"> 
            <h2>CONCENTRATE</h2>
            <p>Puedes activar modo de concentración para estudiar y hacer tareas.</p>
          </div>
        </div>
      </div>
      
      {/* Columna derecha */}
      <div className="right-column">
        <div className="top-card">
          <div className="intro-text">
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h1>La U es</h1>
              <span className="mas">+</span>
            </div>
            <h1>que solo clases</h1>
          </div>
          <img src={estudianteImg} alt="Estudiante" className="student-img" />
        </div>
        
        <div className="auth-card">
          <h2>¡COMIENZA AHORA!</h2>
          <div className="auth-buttons">
            <button className="btn btn-login" onClick={() => navigate('/login')}>
              INICIAR SESIÓN
            </button>
            <button className="btn btn-register" onClick={() => navigate('/register')} >
              REGISTRARSE
            </button>
          </div>
        </div>
      </div>
    </div>
    <div className="main-bottom"></div>
    </div>
  );
}

export default LandingPage;
