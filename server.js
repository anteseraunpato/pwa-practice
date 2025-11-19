const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

app.post("/sync", (req, res) => {
  console.log("📌 Datos recibidos del cliente:", req.body);
  res.json({ ok: true, message: "Datos sincronizados correctamente" });
});

app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});
