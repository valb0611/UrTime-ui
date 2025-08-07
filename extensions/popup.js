document.addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('toggle');
  
  chrome.storage.sync.get(['modoConcentracion'], (result) => {
    button.textContent = result.modoConcentracion ? 'Desactivar modo concentración' : 'Activar modo concentración';
  });

  button.onclick = () => {
    chrome.storage.sync.get(['modoConcentracion'], (result) => {
      const nuevoEstado = !result.modoConcentracion;
      chrome.storage.sync.set({ modoConcentracion: nuevoEstado }, () => {
        button.textContent = nuevoEstado ? 'Desactivar modo concentración' : 'Activar modo concentración';
      });
    });
  };
});
