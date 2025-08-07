let modoConcentracionActivo = false;

// Escucha mensajes externos para activar o desactivar modo concentración
chrome.runtime.onMessageExternal.addListener((request, sender, sendResponse) => {
  if (typeof request.activarModo !== 'undefined') {
    modoConcentracionActivo = request.activarModo;
    console.log("Modo concentración cambiado a:", modoConcentracionActivo);
    sendResponse({ estado: modoConcentracionActivo });
  }
});

// Bloquea nuevas pestañas si modo concentración está activo
chrome.tabs.onCreated.addListener((tab) => {
  if (!modoConcentracionActivo) return;

  // Evita bloquear pestañas de la extensión
  if (tab.url?.startsWith("chrome-extension://")) return;

  // Mostrar notificación
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icon128.png', // asegúrate que este icono exista en la extensión
    title: 'Navegación bloqueada',
    message: 'No se pueden abrir otras pestañas mientras usas el Modo Concentración.',
    priority: 2
  });

  // Cierra la pestaña que se acaba de crear
  chrome.tabs.remove(tab.id);
});
