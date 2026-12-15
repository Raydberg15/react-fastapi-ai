import { readPlatformIdentity } from "./utils/readPlatformIdentity"

function App() {
  const identity = readPlatformIdentity()

  return (
    <main>
      <h1>React FastAPI AI</h1>

      <p>
        Usuario: {identity?.name ?? 'No disponible'}
      </p>

      <p>
        Correo: {identity?.email ?? 'No disponible'}
      </p>
    </main>
  )
}