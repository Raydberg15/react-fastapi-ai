# React FastAPI AI

Aplicación full-stack desarrollada con **React + TypeScript y Python + FastAPI**, preparada para su futura integración con **aXet.flows** de NTT DATA.

El proyecto utiliza una arquitectura monorepo que permite desarrollar, ejecutar y probar el frontend y el backend de manera independiente.

## 1. Stack tecnológico

### Frontend

| Tecnología | Descripción |
|---|---|
| React | Biblioteca para construir interfaces |
| TypeScript | Tipado estático |
| Vite | Servidor de desarrollo y compilación |
| Bun | Gestor de paquetes y ejecución de scripts |
| Tailwind CSS v4 | Estilos |
| Lucide React | Iconos |
| Oxlint | Análisis estático del código |

### Backend

| Tecnología | Descripción |
|---|---|
| Python 3.12 | Lenguaje de programación |
| FastAPI | Framework para desarrollar APIs |
| Uvicorn | Servidor ASGI |
| Pydantic | Validación de datos |
| uv | Gestión de dependencias y entornos Python |

### Plataforma de integración

El proyecto está diseñado para integrarse posteriormente con:

- **aXet.flows SPA App:** publicación del frontend.
- **aXet.flows Python Agent:** ejecución del backend FastAPI.
- **aXet.flows:** integración y orquestación de procesos.

> La integración y el despliegue en aXet.flows están pendientes de configuración y validación.

---

## 2. Estructura del proyecto

```text
react-fastapi-ai/
│
├── backend/
│   └── app/
│       ├── __init__.py
│       └── main.py
│
├── renderer/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   │
│   ├── package.json
│   ├── bun.lock
│   └── vite.config.ts
│
├── docs/
├── flows/
├── scripts/
│
├── .gitignore
├── .python-version
├── pyproject.toml
├── uv.lock
└── README.md
```

**Directorios principales:**

- `backend/`: código de Python y FastAPI.
- `renderer/`: aplicación React + TypeScript.
- `docs/`: documentación técnica.
- `flows/`: configuraciones y definiciones de aXet.flows.
- `scripts/`: scripts auxiliares de automatización y despliegue.

---

## 3. Requisitos previos

Antes de ejecutar el proyecto, instalar:

| Herramienta | Requisito |
|---|---|
| Git | Instalado |
| Bun | Versión compatible con el proyecto |
| uv | Instalado |
| Python | 3.12, gestionable mediante uv |
| VS Code | Recomendado |

### Verificar instalaciones

Abrir PowerShell:

```powershell
git --version
bun --version
uv --version
```

### Instalación de Bun

Consultar la documentación oficial:

https://bun.com/docs/installation

### Instalación de uv

En Windows:

```powershell
winget install --id astral-sh.uv -e
```

Documentación:

https://docs.astral.sh/uv/

### Instalar Python 3.12

Si no está disponible:

```powershell
uv python install 3.12
```

No es necesario instalar manualmente todas las dependencias de Python.

---

## 4. Clonar el repositorio

Abrir PowerShell y ejecutar:

```powershell
git clone <URL_DEL_REPOSITORIO>
```

Reemplazar `<URL_DEL_REPOSITORIO>` por la dirección del repositorio autorizado.

Ingresar al proyecto:

```powershell
cd react-fastapi-ai
```

La carpeta debe contener `renderer/`, `backend/`, `pyproject.toml` y `uv.lock`.

---

## 5. Configurar el backend

Desde la **raíz del repositorio**, ejecutar:

```powershell
uv sync --locked
```

Este comando:

1. Verifica las dependencias declaradas en `pyproject.toml`.
2. Utiliza las versiones registradas en `uv.lock`.
3. Prepara el entorno virtual `.venv`.
4. Instala las dependencias necesarias.

No es necesario ejecutar `pip install` ni activar manualmente el entorno virtual.

### Iniciar FastAPI

Ejecutar:

```powershell
uv run uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

El backend estará disponible en:

**http://127.0.0.1:8000**

Documentación interactiva:

**http://127.0.0.1:8000/docs**

### Verificar el backend

Abrir:

http://127.0.0.1:8000/backend/api/health

Respuesta esperada:

```json
{
  "status": "ok",
  "service": "react-fastapi-ai"
}
```

---

## 6. Configurar el frontend

Abrir una **segunda terminal**.

Desde la raíz del repositorio:

```powershell
cd renderer
```

Instalar las dependencias:

```powershell
bun install --frozen-lockfile
```

Este comando utiliza el archivo `bun.lock` para instalar las versiones correspondientes.

### Iniciar React

```powershell
bun run dev
```

Abrir:

**http://localhost:4200**

El frontend se ejecutará mediante Vite.

### Compilar el frontend

Para verificar que la aplicación puede compilarse:

```powershell
bun run build
```

Los archivos compilados se generan en:

```text
renderer/dist/
```

Esta carpeta no debe subirse a Git.

---

## 7. Comunicación entre React y FastAPI

Durante el desarrollo local utilizamos el proxy de Vite.

Archivo:

`renderer/vite.config.ts`

Configuración:

```typescript
server: {
  port: 4200,
  strictPort: true,
  proxy: {
    "/backend": {
      target: "http://127.0.0.1:8000",
      changeOrigin: true,
    },
  },
},
```

Esto permite realizar peticiones desde React utilizando rutas relativas.

Por ejemplo:

```typescript
const response = await fetch("/backend/api/health");

if (!response.ok) {
  throw new Error(`HTTP ${response.status}`);
}

const data = await response.json();

console.log(data);
```

No es necesario utilizar directamente `http://localhost:8000` desde el frontend durante el desarrollo local.

**Importante:** este proxy funciona únicamente con el servidor de desarrollo Vite. La integración con aXet.flows requerirá configurar sus rutas correspondientes.

---

## 8. Endpoints disponibles

Actualmente tenemos los siguientes endpoints de prueba:

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/backend/api/health` | Comprueba el estado del backend |
| POST | `/backend/api/` | Ejecuta una acción de ejemplo |

### Ejemplo de petición POST

Endpoint:

```http
POST /backend/api/
Content-Type: application/json
```

Body:

```json
{
  "method": "demo",
  "action": "hello",
  "data": {}
}
```

Respuesta esperada:

```json
{
  "statusCode": 200,
  "data": {
    "message": "Hola desde FastAPI"
  }
}
```

El contrato `method/action` toma como referencia la arquitectura de integración del proyecto React + FastAPI de aXet.flows.

---

## 9. Agregar dependencias

### Frontend

Ingresar a `renderer/`:

```powershell
cd renderer
```

Instalar una dependencia:

```powershell
bun add nombre-paquete
```

Instalar una dependencia de desarrollo:

```powershell
bun add -d nombre-paquete
```

Después de instalar dependencias, conservar actualizado `bun.lock`.

### Backend

Desde la raíz del repositorio:

```powershell
uv add nombre-paquete
```

Para una dependencia exclusiva de desarrollo:

```powershell
uv add --dev nombre-paquete
```

Esto actualizará:

```text
pyproject.toml
uv.lock
```

Ambos archivos deben versionarse en Git.

---

## 10. Flujo de trabajo con Git

Antes de comenzar a desarrollar, actualizar el código:

```powershell
git pull
```

Para implementar funcionalidades nuevas, trabajar preferentemente en una rama:

```powershell
git switch -c feature/nombre-funcionalidad
```

Después de realizar cambios:

```powershell
git add .
git commit -m "feat: descripcion del cambio"
git push -u origin feature/nombre-funcionalidad
```

Crear un Pull Request para integrar los cambios en la rama principal.

Evitar subir credenciales, tokens, archivos `.env` y dependencias instaladas localmente.

---

## 11. Problemas frecuentes

### El frontend no conecta con FastAPI

Comprobar que el backend esté ejecutándose en el puerto `8000`.

Verificar:

http://127.0.0.1:8000/backend/api/health

Revisar también que el proxy esté configurado en `vite.config.ts`.

### El puerto 4200 está ocupado

Cerrar el proceso que utiliza el puerto o revisar la configuración de Vite.

### El puerto 8000 está ocupado

Identificar qué proceso está utilizando el puerto antes de iniciar una segunda instancia de FastAPI.

### Bun no encuentra las dependencias

Desde `renderer/`:

```powershell
bun install --frozen-lockfile
```

### uv no encuentra las dependencias

Desde la raíz:

```powershell
uv sync --locked
```

### Python no encuentra el módulo `app`

Comprobar que se ejecuta Uvicorn desde la raíz del proyecto y que existe:

```text
backend/app/main.py
```

Utilizar el argumento:

```powershell
--app-dir backend
```

---

## 12. Estado actual del proyecto

| Funcionalidad | Estado |
|---|---|
| React + TypeScript | Configurado |
| Vite | Configurado |
| Bun | Configurado |
| Tailwind CSS | Configurado |
| Python + FastAPI | Configurado |
| uv | Configurado |
| API de prueba | Implementada |
| Comunicación local React/FastAPI | Pendiente de validación conjunta |
| Autenticación Okta | Pendiente |
| Integración aXet.flows | Pendiente |
| Despliegue Cloud | Pendiente |
| Agentes de IA | Pendiente |

---

## 13. Integración futura con aXet.flows

La aplicación está organizada siguiendo las convenciones estructurales del template de referencia de aXet.flows.

El objetivo es desplegar:

- Frontend mediante **SPA App**.
- Backend mediante **Python Agent**, utilizando FastAPI.
- Procesos e integraciones mediante los nodos disponibles de aXet.flows.

La configuración específica del despliegue se documentará en `docs/` cuando se haya validado en el entorno corporativo.

---

## 14. Inicio rápido

Para desarrolladores que ya tienen Git, Bun y uv instalados:

**Terminal 1 — Backend**

```powershell
uv sync --locked

uv run uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

**Terminal 2 — Frontend**

```powershell
cd renderer

bun install --frozen-lockfile

bun run dev
```

**Direcciones:**

| Servicio | URL |
|---|---|
| React | http://localhost:4200 |
| FastAPI | http://127.0.0.1:8000 |
| Swagger UI | http://127.0.0.1:8000/docs |
| Health Check | http://127.0.0.1:8000/backend/api/health |

Con ambos servidores en funcionamiento, el entorno local estará preparado para comenzar a desarrollar.