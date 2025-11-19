const statusEl = document.getElementById("status");
const listaOfflineEl = document.getElementById("offline-list");
const listaOnlineEl = document.getElementById("online-list");

function setStatus(msg, color = "black") {
  statusEl.innerText = msg;
  statusEl.style.color = color;
}

function guardar() {
  const valor = document.getElementById("texto").value;
  if (!valor) return alert("Escribe algo");

  let pendientes = JSON.parse(localStorage.getItem("pendientes")) || [];

  pendientes.push({
    texto: valor,
    fecha: new Date().toISOString(),
  });

  localStorage.setItem("pendientes", JSON.stringify(pendientes));

  renderPendientes();

  setStatus("Guardado localmente (offline).", "orange");
}

async function sincronizar() {
  let pendientes = JSON.parse(localStorage.getItem("pendientes")) || [];

  if (pendientes.length === 0) {
    setStatus("Nada que sincronizar.", "gray");
    return;
  }

  setStatus("Sincronizando...", "blue");
  
  try {
    const res = await fetch("http://192.168.68.106:3000/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pendientes),
    });

    const data = await res.json();

    if (data.ok) {
      // mover pendientes → historial local
      let historial = JSON.parse(localStorage.getItem("historial")) || [];
      historial = [...historial, ...pendientes];
      localStorage.setItem("historial", JSON.stringify(historial));

      // limpiar pendientes
      localStorage.removeItem("pendientes");

      renderPendientes();
      renderHistorialOnline();

      setStatus("Datos sincronizados ✔", "green");
    }

  } catch (err) {
    console.log("❌ Error sincronizando:", err);
    setStatus("Error. Se intentará luego.", "red");
  }
}

async function cargarHistorialOnline() {
  try {
    const res = await fetch("http://192.168.68.106:3000/historial");
    const data = await res.json();

    if (data.ok) {
      listaOnlineEl.innerHTML = "";
      data.data.forEach(item => {
        listaOnlineEl.innerHTML += `<li>✔ ${item.texto} <small>${item.fecha}</small></li>`;
      });
    }

  } catch (err) {
    console.log("No se pudo cargar historial online");
  }
}

function renderPendientes() {
  const pendientes = JSON.parse(localStorage.getItem("pendientes")) || [];
  listaOfflineEl.innerHTML = "";

  pendientes.forEach(item => {
    listaOfflineEl.innerHTML += `<li>⏳ ${item.texto} <small>${item.fecha}</small></li>`;
  });
}

async function renderHistorialOnline() {
  await cargarHistorialOnline();
}

// cuando vuelve internet → sincronizar
window.addEventListener("online", () => {
  setStatus("¡Volvió internet! Sincronizando...", "blue");
  sincronizar();
});

// cargar datos al iniciar
renderPendientes();
renderHistorialOnline();


// registrar SW
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}
