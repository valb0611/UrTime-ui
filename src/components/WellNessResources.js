import React, { useState } from 'react';
import '../assets/css/WellnessResources.css'; // Asegúrate de tener tu archivo CSS

const recursos = [
  {
    nombre: 'UCR',
    titulo: ' Atención Psicológica UCR',
    descripcion: 'Solicita una cita con profesionales en psicología para acompañamiento emocional. Gratuito para estudiantes.',
    correo: 'psicologia.estudiantil@ucr.ac.cr',
    telefono: '2511-1234',
    link: 'https://orientacion.ucr.ac.cr'
  },
  {
    nombre: 'TEC',
    titulo: ' Atención Psicológica TEC',
    descripcion: 'Apoyo psicológico y orientación para estudiantes del Tecnológico de Costa Rica.',
    correo: 'psicologia@itcr.ac.cr',
    telefono: '2550-2424',
    link: 'https://www.tec.ac.cr/psicologia-clinica'
  },
  {
    nombre: 'UNA',
    titulo: ' Atención Psicológica UNA',
    descripcion: 'Servicios psicológicos y talleres de bienestar para estudiantes de la Universidad Nacional.',
    correo: 'bienestar@una.ac.cr',
    telefono: '2277-7000',
    link: 'https://www.una.ac.cr/estudiantes/#servicios_estudiantes'
  },
  {
    nombre: 'UNED',
    titulo: ' Atención Psicológica UNED',
    descripcion: 'Asesoría psicológica y talleres para estudiantes de la Universidad Estatal a Distancia.',
    correo: 'psicologia@uned.ac.cr',
    telefono: '2523-8000',
    link: 'https://www.uned.ac.cr/vida-estudiantil/oficina-de-orientacion-y-desarrollo-estudiantil/orientacion-y-atencion-psicoeducativa'
  },
  {
    nombre: 'ULatina',
    titulo: ' Atención Psicológica ULatina',
    descripcion: 'Apoyo psicológico y bienestar integral para estudiantes de la Universidad Latina.',
    correo: 'bienestar@ulatina.ac.cr',
    telefono: '2524-4444',
    link: 'https://ulatina.ac.cr/experiencia-universitaria#asistencia-academica'
  },
  {
    nombre: 'Fidélitas',
    titulo: ' Atención Psicológica Universidad Fidélitas',
    descripcion: 'Servicio de psicología para estudiantes, con énfasis en salud mental y bienestar.',
    correo: 'psicologia@ufidelitas.ac.cr',
    telefono: '2299-6000',
    link: 'https://estudiantes.ufidelitas.ac.cr/wp-login.php?redirect_to=https%3A%2F%2Festudiantes.ufidelitas.ac.cr%2F%3F_gl%3D1%252A1af057t%252A_gcl_au%252AMTU5NDQ0MjY5My4xNzU0MDk5NDQz'
  },
  {
    nombre: 'UAM',
    titulo: ' Atención Psicológica Universidad Americana (UAM)',
    descripcion: 'Apoyo psicológico, talleres y seguimiento para estudiantes UAM.',
    correo: 'bienestar@uam.ac.cr',
    telefono: '2200-2222',
    link: 'https://uam.ac.cr/servicios/estudiantes/oficina-desarrollo-estudiantil'
  },
  {
    nombre: 'ULACIT',
    titulo: ' Atención Psicológica ULACIT',
    descripcion: 'Apoyo psicológico, talleres y orientación integral para estudiantes de la Universidad Latinoamericana de Ciencia y Tecnología.',
    correo: 'bienestar@ulacit.ac.cr',
    telefono: '2523-4000',
    link: 'https://www.ulacit.ac.cr/salud-deporte-bienestar/'
   }


];

const WellnessResources = () => {
  const [busqueda, setBusqueda] = useState('');

  const recursosFiltrados = recursos.filter((recurso) =>
    recurso.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    recurso.titulo.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="Resources-container">
      <div className="Resources-header">
        <h2>Contactos de Bienestar</h2>
        <input
          type="text"
          placeholder="Buscar universidad..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="search-bar"
        />
      </div>

      <div className="Resources-resources">
        {recursosFiltrados.map((r, index) => (
          <div className="resource-resource-card" key={index}>
            <h3>{r.titulo}</h3>
            <p>{r.descripcion}</p>
            <p><strong>Correo:</strong> {r.correo}</p>
            <p><strong>Teléfono:</strong> {r.telefono}</p>
            <a href={r.link} target="_blank" rel="noopener noreferrer">Sitio Web</a>
          </div>
        ))}
        {recursosFiltrados.length === 0 && (
          <p style={{ marginTop: '1rem', fontStyle: 'italic' }}>No se encontraron resultados.</p>
        )}
      </div>
    </div>
  );
};

export default WellnessResources;
