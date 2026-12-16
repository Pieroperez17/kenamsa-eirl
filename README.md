# KENAMSA E.I.R.L.

Web corporativa en React + Vite. `npm install` y `npm run dev` para verla en local.

## Rutas

Las direcciones se definen en `src/lib/routes.js`. `vercel.json` hace que cualquier ruta cargue la aplicación; otro hosting necesitaría una regla equivalente.

## Backend

Las funciones de `api/` corren en Vercel y comparten el código de `server/`.

- **Datos:** Postgres en Neon (`DATABASE_URL`). Los cambios de la base están en `server/migrations.js` y se aplican solos en cada despliegue de producción.
- **Fotos:** Vercel Blob (`BLOB_STORE_ID`).
- **Panel:** `/admin`, con sesión de 7 días. El primer administrador se crea al desplegar con `ADMIN_EMAIL` y `ADMIN_PASSWORD`; después conviene borrar `ADMIN_PASSWORD` de Vercel y cambiar la contraseña desde el panel. Para recuperar el acceso, define un `ADMIN_EMAIL` nuevo con su `ADMIN_PASSWORD` y vuelve a desplegar.
- **Cotizaciones:** se guardan en la base y se envían por correo con [Resend](https://resend.com) (`RESEND_API_KEY`, `QUOTE_TO`, `QUOTE_FROM`). Si el correo falla, los archivos quedan en la base y se descargan desde el panel. Con el remitente por defecto, Resend solo permite enviar al correo dueño de la cuenta.

### En local

`npm run dev` incluye la API, con una base y fotos propias en `.datos.local/` que no tocan producción. El usuario local está en `server/dev.js`. Los correos no se envían.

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
