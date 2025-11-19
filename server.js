const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

let historial = []; // memoria temporal del servidor

// recibir datos y guardarlos en el historial global
app.post("/sync", (req, res) => {
  console.log("📌 Datos recibidos del cliente:", req.body);

  historial = [...historial, ...req.body];

  res.json({ ok: true });
});

// enviar historial al cliente
app.get("/historial", (req, res) => {
  res.json({ ok: true, data: historial });
});

app.listen(3000, () => {
  console.log("Servidor corriendo en http://192.168.68.106:3000");
});
