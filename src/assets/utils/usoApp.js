export const medirTiempoSesion = () => {
  const inicio = Date.now();

  const enviarTiempo = () => {
    const minutos = Math.floor((Date.now() - inicio) / 60000);

    if (minutos > 0) {
      fetch('http://localhost:3000/usuarios/registro-tiempo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ minutosSesion: minutos })
      }).then(() => console.log('Tiempo enviado:', minutos));
    }
  };

  window.addEventListener('beforeunload', enviarTiempo);
};
