require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/css')));

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch(err => console.error('❌ Error de conexión:', err));

const TurnoSchema = new mongoose.Schema({
  cliente: { type: String, required: true, trim: true },
  servicio: { type: String, required: true, trim: true },
  fecha: { type: String, required: true },
  hora: { type: String, required: true },
  estado: { type: String, enum: ['Pendiente', 'Confirmado'], default: 'Pendiente' }
});

const Turno = mongoose.model('Turno', TurnoSchema);

// Función auxiliar para validar datos y fecha local
function validarDatosTurno({ cliente, servicio, fecha, hora }) {
  if (!cliente || !cliente.trim() || !servicio || !servicio.trim()) {
    return '⚠️ El nombre del cliente y el servicio son obligatorios y no pueden ser solo espacios.';
  }
  if (!fecha || !hora) {
    return '⚠️ La fecha y la hora son obligatorias.';
  }
  const hoyLocal = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local
  if (fecha < hoyLocal) {
    return '⚠️ No se permiten turnos en fechas anteriores a hoy.';
  }
  return null;
}

// Obtener todos los turnos (ordenados por fecha y hora)
app.get('/api/turnos', async (req, res) => {
  try {
    const turnos = await Turno.find().sort({ fecha: 1, hora: 1 });
    res.json(turnos);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los turnos.' });
  }
});

// Crear un turno nuevo
app.post('/api/turnos', async (req, res) => {
  try {
    const errorValidacion = validarDatosTurno(req.body);
    if (errorValidacion) return res.status(400).json({ error: errorValidacion });

    const { cliente, servicio, fecha, hora } = req.body;

    const turnoExistente = await Turno.findOne({ fecha, hora });
    if (turnoExistente) {
      return res.status(400).json({ error: '⚠️ Ese día y horario ya están ocupados.' });
    }

    const nuevoTurno = new Turno({
      cliente: cliente.trim(),
      servicio: servicio.trim(),
      fecha,
      hora
    });
    await nuevoTurno.save();
    res.status(201).json(nuevoTurno);
  } catch (error) {
    res.status(500).json({ error: 'Error interno al guardar el turno.' });
  }
});

// Modificar datos o confirmar estado de un turno
app.put('/api/turnos/:id', async (req, res) => {
  try {
    const esEdicionDatos = req.body.cliente !== undefined;

    if (esEdicionDatos) {
      const errorValidacion = validarDatosTurno(req.body);
      if (errorValidacion) return res.status(400).json({ error: errorValidacion });

      const { cliente, servicio, fecha, hora } = req.body;
      const turnoOcupado = await Turno.findOne({ fecha, hora, _id: { $ne: req.params.id } });
      if (turnoOcupado) {
        return res.status(400).json({ error: '⚠️ Ese día y horario ya están ocupados por otro turno.' });
      }

      const actualizado = await Turno.findByIdAndUpdate(
        req.params.id,
        { cliente: cliente.trim(), servicio: servicio.trim(), fecha, hora },
        { new: true }
      );
      return res.json(actualizado);
    }

    // Si no envía datos de formulario, confirma el estado
    const confirmado = await Turno.findByIdAndUpdate(
      req.params.id,
      { estado: 'Confirmado' },
      { new: true }
    );
    res.json(confirmado);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el turno.' });
  }
});

// Eliminar un turno
app.delete('/api/turnos/:id', async (req, res) => {
  try {
    await Turno.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Turno eliminado correctamente.' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el turno.' });
  }
});

app.listen(3000, () => {
  console.log('🚀 Servidor corriendo en http://localhost:3000');
});
