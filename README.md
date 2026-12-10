# ASVP · Frontend (React 19 + TypeScript 6 + Inertia 3 + Vite 8)

Interfaz web SPA servida a través de Laravel + Inertia 3, con Tailwind CSS 4 y tooling estricto. Compila de forma autónoma sin requerir un servidor Laravel activo.

## Integración con Laravel

- **Modo autónomo / CI (`npm run build`)**: compila `src/app.tsx` y `src/css/app.css` en `dist/build/manifest.json`.
- **Modo desarrollo HMR (perfil `dev` en Compose)**: Vite corre en `127.0.0.1:5173`, escribe el archivo `hot` en el volumen compartido `asvp_vite_runtime` (leído por Laravel en `storage/framework/vite/hot`) y lo elimina al detenerse.
- **Modo compilado en Compose (`frontend-build`)**: compila hacia el volumen `asvp_vite_build` (montado en `backend/public/build:ro`) y borra `hot`.

## Validación en contenedor (sin Node en el host)

Desde la raíz del proyecto:

```powershell
docker compose --profile dev run --rm --no-deps vite npm ci
docker compose --profile dev run --rm --no-deps vite npm run typecheck
docker compose --profile dev run --rm --no-deps vite npm run lint
docker compose --profile dev run --rm --no-deps vite npm run format:check
docker compose --profile dev run --rm --no-deps vite npm run test:coverage
docker compose --profile dev run --rm --no-deps vite npm run build
docker compose --profile dev run --rm --no-deps vite npm audit --audit-level=high
```
