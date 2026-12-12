# Historial de cambios

## 0.2.0 — Administración y vista estudiante

- Accesos visibles a Administración y Estudiante, con instalación inicial guiada.
- Vista previa del estudiante persistente durante la pestaña, sin borradores ni controles del equipo.
- Carpetas con portadas subidas y bloques de imágenes con descripciones.
- Catálogo público que oculta carpetas sin lecciones publicadas.
- Validación de formatos y tamaño de imágenes, con acceso ligado a publicaciones.
- Pruebas de permisos y recorrido completo de creación, publicación y consumo.

## 0.1.1 — Preparación de despliegue

- Configuración de Vercel como proxy hacia el servidor persistente, con validación de origen.
- Blueprint de Render con disco persistente y cookies seguras.
- Lista explícita de orígenes HTTPS autorizados conservando CSRF.
- Subidas en bloques de 4 MiB.
- Pruebas de proxy y build añadidas a GitHub Actions.
- Documentación actualizada con bloqueos reales de publicación y procedimiento de activación.

## 0.1.0 — Base inicial

- Academia con roles de administrador, editor y estudiante.
- Módulos y clases con vistas de tarjetas/lista y bloques ordenables.
- Grabación de pantalla y cámara flotante, anotaciones y fondos.
- Seguimiento individual, comentarios y exportación de avances.
- Caché ETag, índices SQLite y protección de operaciones concurrentes.
- 18 pruebas de integración y pruebas de navegador con dispositivos simulados.
- Flujo de GitHub Actions para pruebas del servidor y sintaxis JavaScript.

Esta versión identifica el código existente. No implica que el servidor completo esté publicado en Vercel.
