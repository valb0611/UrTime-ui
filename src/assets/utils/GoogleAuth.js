import { gapi } from 'gapi-script';

const CLIENT_ID = '20183583607-c5nrbek7ufjhhpl21sjmcajf0b8e8971.apps.googleusercontent.com';
const API_KEY = 'AIzaSyDm4I9tRPwcQO2pk8zFhTWeyP1Ig9kj8zI';
const SCOPES = "https://www.googleapis.com/auth/calendar";


let gapiInitialized = false;



export const iniciarSesionGoogle = async () => {
  try {
    const auth = gapi.auth2.getAuthInstance();
    await auth.signIn();
    console.log("✅ Usuario autenticado con Google");
  } catch (error) {
    console.error("❌ Error al iniciar sesión con Google:", error);
    throw error;
  }
};

export const crearEventoEnGoogle = async (tarea) => {
  try {
    // ✅ Asegúrate de que el usuario esté autenticado
    if (!gapi.auth2.getAuthInstance().isSignedIn.get()) {
      await iniciarSesionGoogle();
    }

    const fechaInicio = new Date(tarea.FechaEntrega);
    fechaInicio.setHours(10, 0, 0);

    const fechaFin = new Date(fechaInicio.getTime() + 60 * 60 * 1000); // +1 hora

    const evento = {
      summary: tarea.Titulo,
      description: tarea.Descripcion,
      start: {
        dateTime: fechaInicio.toISOString(),
        timeZone: 'America/Costa_Rica',
      },
      end: {
        dateTime: fechaFin.toISOString(),
        timeZone: 'America/Costa_Rica',
      },
    };

    const respuesta = await gapi.client.calendar.events.insert({
      calendarId: 'primary',
      resource: evento,
    });

    console.log("✅ Evento creado en Google Calendar:", respuesta);
  } catch (error) {
    console.error("❌ Error al crear evento en Google Calendar:", error);
    throw error;
  }
};


export const iniciarGoogle = () => {
  try {
    gapi.load('client:auth2', async () => {
      try {
        await gapi.client.init({
          apiKey: API_KEY,
          clientId: CLIENT_ID,
          scope: SCOPES,
          discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'],
        });
        console.log('Google API inicializada');
      } catch (initErr) {
        console.error('Error en gapi.client.init:', initErr);
      }
    });
  } catch (loadErr) {
    console.error('Error en gapi.load:', loadErr);
  }
};


