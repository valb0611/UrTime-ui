import React, { useEffect } from 'react';
import { iniciarGoogle, iniciarSesionGoogle } from '../assets/utils/GoogleAuth';

const GoogleLoginTest = () => {
  useEffect(() => {
    iniciarGoogle(); // Inicializa Google API
  }, []);

  return (
    <div>
      <h2>Iniciar sesión con Google</h2>
      <button onClick={iniciarSesionGoogle}>Login con Google</button>
    </div>
  );
};

export default GoogleLoginTest;
