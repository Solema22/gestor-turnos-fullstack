const API_URL = 'http://localhost:3000/api/turnos';
let turnosCache = [];

function obtenerFechaHoyLocal() {
  return new Date().toLocaleDateString('en-CA');
}

document.getElementById('fecha').setAttribute('min', obtenerFechaHoyLocal());

function mostrarError(mensaje) {
  const alerta = document.getElementById('alertaError');
  alerta.textContent = mensaje;
  alerta.classList.remove('d-none');
  setTimeout(() => alerta.classList.add('d-none'), 5000);
}

async function cargarTurnos() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Error al obtener los turnos.');
    
    turnosCache = await res.json();

    document.getElementById('totalTurnos').textContent = turnosCache.length;
    document.getElementById('pendientesTurnos').textContent = turnosCache.filter(t => t.estado !== 'Confirmado').length;
    document.getElementById('confirmadosTurnos').textContent = turnosCache.filter(t => t.estado === 'Confirmado').length;

    aplicarFiltros();
  } catch (error) {
    mostrarError('⚠️ No se pudo conectar con el servidor. Verificá que esté encendido.');
  }
}

function aplicarFiltros() {
  const textoBusqueda = document.getElementById('buscadorCliente').value.toLowerCase().trim();
  const estadoSeleccionado = document.getElementById('filtroEstado').value;

  const turnosFiltrados = turnosCache.filter(t => {
    const estadoTurno = t.estado || 'Pendiente';
    const coincideTexto = t.cliente.toLowerCase().includes(textoBusqueda) || 
                          t.servicio.toLowerCase().includes(textoBusqueda);
    const coincideEstado = estadoSeleccionado === 'Todos' || estadoTurno === estadoSeleccionado;
    return coincideTexto && coincideEstado;
  });

  renderizarTabla(turnosFiltrados);
}

document.getElementById('buscadorCliente').addEventListener('input', aplicarFiltros);
document.getElementById('filtroEstado').addEventListener('change', aplicarFiltros);

function renderizarTabla(turnos) {
  const tbody = document.getElementById('listaTurnos');
  tbody.replaceChildren();

  if (turnos.length === 0) {
    const trVacio = document.createElement('tr');
    const tdVacio = document.createElement('td');
    tdVacio.colSpan = 6;
    tdVacio.className = 'text-center text-muted py-3';
    tdVacio.textContent = 'No se encontraron turnos para mostrar.';
    trVacio.appendChild(tdVacio);
    tbody.appendChild(trVacio);
    return;
  }

  turnos.forEach(t => {
    const tr = document.createElement('tr');
    if (t.estado === 'Confirmado') tr.classList.add('table-success');

    const tdCliente = document.createElement('td');
    tdCliente.textContent = t.cliente;

    const tdServicio = document.createElement('td');
    tdServicio.textContent = t.servicio;

    const tdFecha = document.createElement('td');
    tdFecha.textContent = t.fecha;

    const tdHora = document.createElement('td');
    tdHora.textContent = t.hora;

    const tdEstado = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge ${t.estado === 'Confirmado' ? 'bg-success' : 'bg-warning text-dark'}`;
    badge.textContent = t.estado || 'Pendiente';
    tdEstado.appendChild(badge);

    const tdAccion = document.createElement('td');

    if (t.estado !== 'Confirmado') {
      const btnConfirmar = document.createElement('button');
      btnConfirmar.className = 'btn btn-success btn-sm me-1 btn-confirmar';
      btnConfirmar.dataset.id = t._id;
      btnConfirmar.textContent = 'Confirmar';
      tdAccion.appendChild(btnConfirmar);
    }

    const btnEditar = document.createElement('button');
    btnEditar.className = 'btn btn-warning btn-sm me-1 btn-editar';
    btnEditar.dataset.id = t._id;
    btnEditar.textContent = 'Editar';
    tdAccion.appendChild(btnEditar);

    const btnEliminar = document.createElement('button');
    btnEliminar.className = 'btn btn-danger btn-sm btn-eliminar';
    btnEliminar.dataset.id = t._id;
    btnEliminar.textContent = 'Cancelar';
    tdAccion.appendChild(btnEliminar);

    tr.append(tdCliente, tdServicio, tdFecha, tdHora, tdEstado, tdAccion);
    tbody.appendChild(tr);
  });
}

document.getElementById('listaTurnos').addEventListener('click', async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('btn-confirmar')) {
    await confirmarTurno(id);
  } else if (e.target.classList.contains('btn-editar')) {
    cargarDatosEdicion(id);
  } else if (e.target.classList.contains('btn-eliminar')) {
    await eliminarTurno(id);
  }
});

function cargarDatosEdicion(id) {
  const turno = turnosCache.find(t => t._id === id);
  if (!turno) return;

  document.getElementById('turnoId').value = turno._id;
  document.getElementById('cliente').value = turno.cliente;
  document.getElementById('servicio').value = turno.servicio;
  document.getElementById('fecha').value = turno.fecha;
  document.getElementById('hora').value = turno.hora;

  const btn = document.getElementById('btnGuardar');
  btn.textContent = 'Guardar';
  btn.classList.replace('btn-primary', 'btn-warning');
  document.getElementById('btnCancelarEdicion').classList.remove('d-none');
}

function cancelarEdicion() {
  document.getElementById('formTurno').reset();
  document.getElementById('turnoId').value = '';
  document.getElementById('fecha').setAttribute('min', obtenerFechaHoyLocal());
  const btn = document.getElementById('btnGuardar');
  btn.textContent = 'Agendar';
  btn.classList.replace('btn-warning', 'btn-primary');
  document.getElementById('btnCancelarEdicion').classList.add('d-none');
}

document.getElementById('btnCancelarEdicion').addEventListener('click', cancelarEdicion);

document.getElementById('formTurno').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const id = document.getElementById('turnoId').value;
  const cliente = document.getElementById('cliente').value.trim();
  const servicio = document.getElementById('servicio').value.trim();
  const fecha = document.getElementById('fecha').value;
  const hora = document.getElementById('hora').value;

  if (!cliente || !servicio) {
    mostrarError('⚠️ El nombre del cliente y el servicio no pueden estar vacíos o tener solo espacios.');
    return;
  }

  if (fecha < obtenerFechaHoyLocal()) {
    mostrarError('⚠️ No podés agendar turnos en fechas anteriores a hoy.');
    return;
  }

  const datos = { cliente, servicio, fecha, hora };
  const url = id ? `${API_URL}/${id}` : API_URL;
  const metodo = id ? 'PUT' : 'POST';

  try {
    const respuesta = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });

    if (!respuesta.ok) {
      const dataError = await respuesta.json();
      mostrarError(dataError.error || 'Error al procesar el turno.');
      return;
    }

    cancelarEdicion();
    await cargarTurnos();
  } catch (error) {
    mostrarError('⚠️ Error de conexión al intentar guardar el turno.');
  }
});

async function confirmarTurno(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'PUT' });
    if (!res.ok) throw new Error();
    await cargarTurnos();
  } catch {
    mostrarError('⚠️ No se pudo confirmar el turno.');
  }
}

async function eliminarTurno(id) {
  const turno = turnosCache.find(t => t._id === id);
  const nombre = turno ? turno.cliente : 'este cliente';
  
  if (!confirm(`¿Estás segura de que querés cancelar el turno de ${nombre}?`)) {
    return;
  }

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error();
    await cargarTurnos();
  } catch {
    mostrarError('⚠️ No se pudo eliminar el turno.');
  }
}

cargarTurnos();
