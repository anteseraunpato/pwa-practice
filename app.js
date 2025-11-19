function guardar() {
  const valor = document.getElementById("texto").value;

  if (!valor) return alert("Escribe algo");

  let pendientes = JSON.parse(localStorage.getItem("pendientes")) || [];
  
  pendientes.push({
    texto: valor,
    fecha: new Date().toISOString()
  });

  localStorage.setItem("pendientes", JSON.stringify(pendientes));

  document.getElementById("status").innerText =
    "Guardado localmente. Sin conexión o esperando sincronizar.";
}

window.addEventListener("online", () => {
  document.getElementById("status").innerText =
    "¡Volvió internet! Intentando sincronizar...";
  sincronizar();
});

async function sincronizar() {
  const pendientes = JSON.parse(localStorage.getItem("pendientes")) || [];

  if (pendientes.length === 0) {
    document.getElementById("status").innerText = "Nada que sincronizar.";
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pendientes)
    });

    const data = await res.json();

    if (data.ok) {
      localStorage.removeItem("pendientes");
      document.getElementById("status").innerText =
        "Datos sincronizados correctamente ✔";
    }

  } catch (err) {
    console.log("Error de sincronización:", err);
    document.getElementById("status").innerText =
      "Error. Se intentará de nuevo cuando haya Internet.";
  }
}
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js")
    .then(() => console.log("Service Worker registrado"));
}