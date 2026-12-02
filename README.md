#  Sistema de Gestión de Turnos (Full Stack)

![Node.js](https://shields.io)
![Express](https://shields.io)
![MongoDB](https://shields.io)
![JavaScript](https://shields.io)
![Bootstrap](https://shields.io)

Aplicación web para la administración de turnos y reservas de servicios, desarrollada con arquitectura cliente-servidor, persistencia en la nube y buenas prácticas de seguridad tanto en frontend como en backend.

##  Vista Previa
![Vista previa del Gestor de Turnos](./docs/preview.png)

##  Funcionalidades Principales
- **CRUD Completo:** Creación (`POST`), lectura (`GET`), modificación de datos o confirmación de estado (`PUT`) y cancelación con confirmación (`DELETE`) en tiempo real.
- **Búsqueda y Filtrado Dinámico:** Barra de búsqueda instantánea por cliente o servicio y filtro combinado por estado (*Todos*, *Pendientes*, *Confirmados*).
- **Dashboard de Métricas:** Contadores dinámicos en tiempo real de turnos totales, pendientes y confirmados.
- **Reglas de Negocio y Validaciones:**
  - Bloqueo de turnos duplicados en la misma fecha y horario (tanto en alta como en edición) mediante códigos de estado HTTP (`400 Bad Request`).
  - Validación de fecha local (`en-CA`) para impedir reservas en fechas anteriores al día actual y sanitización de espacios vacíos (`.trim()`).

##  Seguridad y Buenas Prácticas
- **Prevención de XSS (Cross-Site Scripting):** Renderizado seguro del DOM utilizando `document.createElement()` y `textContent`, evitando la inyección directa con `innerHTML`.
- **Delegación de Eventos:** Manejo limpio de acciones en la tabla mediante atributos `data-id` y listeners en JavaScript, evitando handlers inline en el HTML.
- **Manejo de Errores:** Bloques `try/catch` en todas las peticiones `fetch` con alertas visuales ante caídas de red o errores del servidor.
- **Protección de Credenciales:** Gestión de variables sensibles mediante `.env` y exclusión en `.gitignore`.

##  Estructura del Proyecto
```text
gestor-turnos-fullstack/
├── docs/
│   └── preview.png         # Captura de la interfaz
├── public/
│   ├── index.html          # Estructura visual y formulario
│   └── app.js              # Lógica frontend, filtros y fetch API
├── .env                    # Variables de entorno (no incluido en el repo)
├── .gitignore              # Exclusión de node_modules y .env
├── index.js                # Servidor Express, rutas REST y conexión MongoDB
├── package.json            # Dependencias y scripts
└── README.md               # Documentación del proyecto
```

## Instalación y Uso Local

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com
   cd gestor-turnos-fullstack
   ```

2. **Instalar las dependencias:**
   ```bash
   npm install
   ```

3. **Configurar las variables de entorno:**
   Creá un archivo `.env` en la raíz del proyecto tomando como ejemplo la siguiente estructura:
   ```env
   MONGO_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/gestor_turnos?retryWrites=true&w=majority
   ```

4. **Iniciar el servidor:**
   ```bash
   node index.js
   ```

5. **Abrir la aplicación:**
   Ingresá en tu navegador a `http://localhost:3000`.
