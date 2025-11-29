const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { createClient } = require('redis');

const app = express();

// ---- Redis connection ----
const client = createClient();
client.connect()
  .then(() => console.log("Conectado a Redis"))
  .catch(err => console.error("Error conectando a Redis:", err));

// ---- Middlewares ----
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("views"));

// ---- Routes ----
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.post('/guardar', async (req, res) => {
  const { nombre, mensaje } = req.body;

  if (!nombre || !mensaje) {
    return res.send("Faltan datos");
  }

  // Guardamos como un ID incremental
  const id = await client.incr("id:mensaje");

  await client.hSet(`mensaje:${id}`, {
    nombre,
    mensaje,
    fecha: new Date().toISOString()
  });

  res.send(`
    <h2>Datos guardados correctamente</h2>
    <a href="/">Volver</a>
  `);
});

app.listen(3088, () => console.log("Servidor corriendo en http://localhost:3088"));