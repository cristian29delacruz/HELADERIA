# 🍦 Sistema de Stock para Heladería

Una aplicación web para gestionar el inventario de una heladería con un sistema de semáforo visual y notificaciones automáticas por email cuando el stock está bajo.

## 🚦 Características

- **Sistema de Semáforo Visual**: Indicadores de color para el estado del stock
  - 🟢 **Verde**: Stock > 20 unidades (Stock normal)
  - 🟡 **Amarillo**: Stock 6-20 unidades (Stock bajo)
  - 🔴 **Rojo**: Stock ≤ 5 unidades (Stock crítico - envía alerta por email)

- **Gestión Completa de Inventario**:
  - Ver stock actual de todos los sabores
  - Agregar nuevos sabores
  - Actualizar cantidades (establecer, agregar, restar)
  - Eliminar sabores
  - Configurar límites personalizados por sabor

- **Notificaciones Automáticas**: Emails de alerta cuando el stock llega a nivel crítico
- **Interfaz Responsiva**: Funciona en desktop, tablet y móvil
- **Actualización en Tiempo Real**: Auto-refresh cada 30 segundos
- **Persistencia de Datos**: Almacenamiento en archivo JSON

## 🛠️ Tecnologías Utilizadas

- **Backend**: Node.js + Express.js
- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **Email**: Nodemailer (compatible con Gmail)
- **Almacenamiento**: JSON files
- **Configuración**: dotenv para variables de entorno

## 📦 Instalación

1. **Clonar o descargar el proyecto**
```bash
git clone <repository-url>
cd heladeria
```

2. **Instalar dependencias**
```bash
# Instalar todas las dependencias (principal, backend y frontend)
npm run install-all

# O instalar individualmente:
npm install              # Dependencias principales
cd backend && npm install   # Dependencias del backend  
cd ../frontend && npm install  # Dependencias del frontend
```

3. **Configurar variables de entorno**

### Backend (backend/)
Edita las variables en `backend/.env`:
```
PORT=3001
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_app_password
EMAIL_ADMIN=admin@heladeria.com
```

## 📧 Configuración de Email

Para que las notificaciones por email funcionen correctamente:

### Gmail (Recomendado)
1. Habilita la autenticación en dos pasos en tu cuenta de Gmail
2. Genera una "App Password" específica para esta aplicación:
   - Ve a [Configuración de cuenta de Google](https://myaccount.google.com/security)
   - Selecciona "Contraseñas de aplicación"
   - Genera una nueva contraseña para "Otra (personalizada)"
   - Usa esta contraseña en `EMAIL_PASS`

### Otros proveedores
Modifica la configuración en `server.js`:
```javascript
const transporter = nodemailer.createTransport({
    host: 'smtp.tu-proveedor.com',
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
```

## 🚀 Ejecutar la Aplicación

### Opción 1: Todo en Uno (Recomendado)
```bash
npm start
```
Ejecuta automáticamente backend (puerto 3001) y frontend (puerto 3000)

### Opción 2: Por Separado

**Backend:**
```bash
cd backend
npm start
```

**Frontend (nueva terminal):**
```bash
cd frontend
npm start
```

### Opción 3: VS Code Tasks
1. Presiona `Ctrl+Shift+P`
2. Escribe "Tasks: Run Task"
3. Selecciona la tarea deseada

Las aplicaciones estarán disponibles en:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

## 📱 Uso de la Aplicación

### Ver Stock
- La página principal muestra todos los sabores con sus indicadores de semáforo
- Los colores indican el estado del stock según las reglas establecidas
- La información se actualiza automáticamente cada 30 segundos

### Agregar Nuevo Sabor
1. Haz clic en "➕ Agregar Sabor"
2. Completa el formulario:
   - Nombre del sabor
   - Cantidad inicial
   - Límite para estado amarillo (opcional, default: 20)
   - Límite para estado rojo (opcional, default: 5)
3. Haz clic en "Agregar"

### Actualizar Stock
1. Haz clic en cualquier tarjeta de sabor
2. Selecciona la acción:
   - **Establecer cantidad**: Define un valor absoluto
   - **Agregar unidades**: Suma al stock actual
   - **Restar unidades**: Resta del stock actual
3. Ingresa la cantidad
4. Haz clic en "Actualizar"

### Eliminar Sabor
1. Haz clic en la tarjeta del sabor
2. Haz clic en "🗑️ Eliminar Sabor"
3. Confirma la eliminación

## 📊 Estructura del Proyecto (Separada)

```
heladeria/                    # Proyecto principal
├── package.json             # Scripts para ejecutar todo junto
├── README.md                # Documentación del proyecto
├── .gitignore              # Archivos a ignorar por Git
├── backend/                # 🚀 API Backend (Puerto 3001)
│   ├── server.js           # Servidor Express con API REST
│   ├── package.json        # Dependencias del backend
│   ├── .env               # Variables de entorno del backend
│   └── data/              # Base de datos JSON
│       └── stock.json     # Datos del stock (auto-creado)
├── frontend/              # 💻 Interfaz Web (Puerto 3000)
│   ├── index.html         # Página principal
│   ├── styles.css         # Estilos CSS
│   ├── script.js          # JavaScript del frontend
│   └── package.json       # Dependencias del frontend
└── .github/
    └── copilot-instructions.md  # Instrucciones para GitHub Copilot
```

## 🚀 Métodos de Ejecución

### Método 1: Ejecutar Todo Junto (Recomendado)
```bash
npm start
```
Esto ejecuta automáticamente tanto el backend como el frontend usando `concurrently`.

### Método 2: Ejecutar por Separado

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend  
npm start
```

### Método 3: Solo Backend (API)
```bash
cd backend
npm start
```
El backend estará disponible en: http://localhost:3001

### Método 4: Solo Frontend (interfaz)
```bash
cd frontend
npm start
```
El frontend estará disponible en: http://localhost:3000

## 🔧 Configuración de URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health

## 🔧 API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/stock` | Obtener todo el stock |
| POST | `/api/stock` | Agregar nuevo sabor |
| PUT | `/api/stock/:sabor` | Actualizar stock de un sabor |
| DELETE | `/api/stock/:sabor` | Eliminar un sabor |

### Ejemplos de Uso de la API

**Obtener stock:**
```bash
curl http://localhost:3000/api/stock
```

**Agregar sabor:**
```bash
curl -X POST http://localhost:3000/api/stock \
  -H "Content-Type: application/json" \
  -d '{"sabor":"pistacho","cantidad":15,"limite_amarillo":20,"limite_rojo":5}'
```

**Actualizar stock:**
```bash
curl -X PUT http://localhost:3000/api/stock/vainilla \
  -H "Content-Type: application/json" \
  -d '{"accion":"subtract","cantidad":5}'
```

## 🎨 Personalización

### Modificar Límites del Semáforo
Edita los valores en `server.js`:
```javascript
const initialStock = {
    sabores: {
        vainilla: { 
            cantidad: 25, 
            limite_amarillo: 20,  // Cambia aquí
            limite_rojo: 5        // Y aquí
        }
    }
};
```

### Cambiar Colores
Modifica los colores en `public/styles.css`:
```css
.stock-item.verde { border-color: #28a745; }
.stock-item.amarillo { border-color: #ffc107; }
.stock-item.rojo { border-color: #dc3545; }
```

### Modificar Frecuencia de Auto-refresh
En `public/script.js`:
```javascript
// Cambiar 30000 (30 segundos) por el valor deseado en milisegundos
setInterval(() => {
    loadStock();
}, 30000);
```

## 🐛 Solución de Problemas

### La aplicación no envía emails
1. Verifica las credenciales en `.env`
2. Para Gmail, asegúrate de usar una App Password
3. Revisa la consola del servidor para errores de autenticación

### Error "ENOENT: no such file or directory"
El directorio `data/` se crea automáticamente al iniciar la aplicación. Si persiste el error, créalo manualmente:
```bash
mkdir data
```

### Puerto ya en uso
Cambia el puerto en `.env`:
```
PORT=3001
```

### Datos perdidos al reiniciar
Los datos se guardan en `data/stock.json`. Si este archivo se elimina, la aplicación creará uno nuevo con datos de ejemplo.

## 📝 Desarrollo

### Agregar Nuevas Características
1. **Backend**: Modifica `server.js` para agregar nuevos endpoints
2. **Frontend**: Actualiza `public/script.js` para la lógica y `public/styles.css` para estilos
3. **Datos**: El esquema se define en la función `getStock()` en `server.js`

### Estructura de Datos
```json
{
  "sabores": {
    "vainilla": {
      "cantidad": 25,
      "limite_amarillo": 20,
      "limite_rojo": 5
    }
  },
  "ultima_actualizacion": "2024-01-01T12:00:00.000Z"
}
```

## 📄 Licencia

ISC License - Ver archivo `package.json` para más detalles.

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit tus cambios (`git commit -am 'Agregar nueva característica'`)
4. Push a la rama (`git push origin feature/nueva-caracteristica`)
5. Abre un Pull Request

## 📞 Soporte

Si encuentras algún problema o tienes sugerencias:
1. Revisa la sección de solución de problemas
2. Verifica la consola del navegador y del servidor para errores
3. Asegúrate de que todas las dependencias estén instaladas
4. Verifica la configuración de las variables de entorno

---

**¡Disfruta gestionando tu heladería con estilo! 🍦✨**