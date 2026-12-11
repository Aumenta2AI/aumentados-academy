# Vercel y almacenamiento persistente

El repositorio completo es https://github.com/Aumenta2AI/aumentados-academy (rama `main`).

## Estado verificado el 11 de diciembre de 2026 (UTC)

- Código recuperado, configuración de despliegue reconstruida y pruebas locales aprobadas.
- La conexión de Vercel devuelve HTTP 403 al crear el proyecto: `You don't have permission to create the project`.
- No hay una conexión activa de Render. No se ha contratado ni activado alojamiento de pago.
- La aplicación completa todavía no está publicada en Vercel. La demo existente en Sites guarda datos solo en el navegador.

## Arquitectura preparada

Vercel reenvía todas las rutas al servidor Python con disco persistente. Esto conserva las cuentas, permisos, borradores, progreso, grabador y videos. No se ejecuta SQLite en el disco temporal de una función Vercel.

`vercel.json` ejecuta `scripts/build-vercel.mjs`, que genera Build Output API v3. El build exige `ACADEMY_API_ORIGIN`; falla si falta, si contiene credenciales o si apunta a otra URL de Vercel, para evitar publicar una configuración incompleta o un bucle.

`render.yaml` configura Docker, chequeo `/api/health`, cookies seguras y disco de 10 GB. El límite de videos es 8 GB para reservar espacio a la base de datos. El plan Starter y el disco de Render son de pago: revisar el precio antes de activarlos. Ejecutar una sola instancia con SQLite.

## Activación

1. Autorizar una conexión de Vercel con permiso para crear proyectos en el equipo correcto y conectar GitHub.
2. Conectar Render e importar este repositorio como Blueprint: https://dashboard.render.com/select-repo?type=blueprint.
3. Configurar en Render `ACADEMY_PUBLIC_ORIGINS` con el origen HTTPS real y definitivo de Vercel, sin ruta. Se permite una lista separada por comas; no usar comodines.
4. Configurar en Vercel `ACADEMY_API_ORIGIN` con el origen HTTPS real entregado por Render, sin ruta.
5. Publicar `main`. Verificar `/api/health` y el acceso a la academia.
6. Leer `/data/setup-code.txt` desde la consola privada de Render y crear el primer administrador. No publicar ni enviar ese código a estudiantes.
7. Crear un módulo y una lección, subir un video, publicar y consultar con una cuenta estudiante. Confirmar que el estudiante no puede editar ni consultar borradores.
8. Reiniciar el servidor y comprobar que conserva cuentas, videos y avances. Probar reproducción con rangos y subida de archivos reales desde el dominio definitivo.

El proxy mantiene las cookies bajo el dominio público. El servidor exige CSRF y rechaza solicitudes cross-site; autoriza únicamente orígenes configurados explícitamente. Los bloques de subida se redujeron a 4 MiB. Los límites y tiempos de proxy del plan real deben verificarse con videos antes de abrir la academia a muchos usuarios.

## Pruebas

```bash
python3 -m unittest discover -s tests -v
node --test tests/build-vercel.test.mjs
node --check public/app.js
node --check public/content.js
node --check public/studio.js
```

Resultado local: 19 pruebas de servidor y 2 de build aprobadas. No se pudo verificar el dominio de producción por el bloqueo de permisos. Las pruebas históricas del grabador con dispositivos simulados no sustituyen la validación con cámaras y micrófonos físicos.
