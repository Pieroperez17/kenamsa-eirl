# KENAMSA E.I.R.L.

Web corporativa en React + Vite. `npm install` y `npm run dev` para verla en local.

## Rutas

Las direcciones se definen en `src/lib/routes.js`. `vercel.json` hace que cualquier ruta cargue la aplicación; otro hosting necesitaría una regla equivalente.

## Formulario de cotización

`api/quote.js` es una función de Vercel que envía cada solicitud por correo con [Resend](https://resend.com). Variables de entorno en Vercel:

- `RESEND_API_KEY` (obligatoria). No la guardes en el repositorio.
- `QUOTE_TO`: destinatario. Por defecto, el correo de KENAMSA.
- `QUOTE_FROM`: remitente. Por defecto `onboarding@resend.dev`, que solo permite enviar al correo con el que se creó la cuenta de Resend. Para usar otro destinatario hay que verificar un dominio propio.

`npm run dev` no ejecuta la función; en local el formulario mostrará un error de envío. Para probarla completa, usa `vercel dev`.

## Catálogo

- `src/data/catalog.json`: categorías y productos que ven los visitantes.
- `/admin`: panel para crear, editar, ocultar, ordenar y eliminar categorías y productos, con fotos y ficha técnica. Guarda solo en el navegador (IndexedDB) y **no tiene inicio de sesión**: ambas cosas dependen del backend.
- Para publicar lo cargado en el panel antes de tener backend: **Exportar**, reemplazar `src/data/catalog.json` con el archivo descargado y volver a desplegar.
- Al conectar el backend, cambiar `readSaved`, `writeSaved` y `clearSaved` en `src/lib/catalogStore.js` por llamadas a la API.

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
