# Bukmi: estado al 27-12-2026 (mediodía)

## Dónde está todo
- App: https://bukmiapp.github.io/Bukmi/ (GitHub Pages, rama `main`)
- Base de datos: Supabase, proyecto `pqzzigeilbhhgmmuvqvv` (plan gratis). Los `.sql` del repo ya están aplicados.
- Google Cloud: proyecto `bukmiapp`, acceso con Google publicado. Confirmación de correo apagada.
- Código: `app.js` (pantallas), `social.js` (seguidores), `juegos.js` (librería 3D y batalla), `resumen.js` (Mi año lector, tarjetas y videos), `index.html` (estilos), `sw.js` (subir la versión de caché al cambiar archivos; va en v49).
- Cuidado: al editar `index.html` por tramos ya se borraron estilos una vez (pantalla de libritos).

## Hecho el 27-12
Entrada rediseñada y aviso dentro de Instagram; sin pantalla de saludo; foto guardada en el teléfono; barra inferior fija;
Mi año: carga con libritos hasta 100 %, personalidad y libros en video, 3 colores (blanco nube por defecto, celeste, burdeo),
desbloqueo con 3 libros leídos, "Por qué te salió", mezclas de géneros, porcentajes que suman 100;
historia "Acabo de terminar"; tocar un libro solo lo muestra hasta elegir; quitar de "Quiero leer";
interruptor para mostrar la personalidad; solo nombre (sin @usuario); banner de Mi año en diciembre y enero;
colores burdeo + celeste; vista previa del enlace (`portada.jpg`).

## Falta probar o ver
- Cómo responde el club de lectura al que se invitó hoy (contar cuentas nuevas)
- Video y vista previa del enlace en otros teléfonos (iPhone y Android)
- Instagram: la cuenta la elige Instagram, no la app

## Ideas propuestas, sin ejecutar
Actividad de amigas en el inicio (la más recomendada), bienvenida "¿Para qué llegaste?", racha de lectura,
botón + en la barra, frases subrayadas, Mi mes en libros, Reto Lector 2027, afiche con QR.
Por ahora se prefiere no complejizar la app y enfocarse en marketing.

## Pendiente de decidir o arreglar
- Buscador de personas distingue tildes
- Quienes entran con Google quedan con usuario `lector_…` (ya no se muestra)
- Dominio propio (para recuperar la clave por correo)
- Si "Quiero leer" debe ser totalmente privado en perfiles públicos
- App siempre clara aunque el teléfono esté en modo oscuro

## Plan de difusión
Historias de fin de año (personalidad, libros en las repisas, frase de una usuaria con su permiso),
pedir que compartan y etiqueten, escribir de a una a cuentas lectoras chilenas pequeñas.

## Antes de crecer o cobrar
Revisión legal de privacidad y términos, correo propio, alojamiento apto para negocio, medio de pago,
inicio de actividades. Revisar la tabla `reports` en Supabase de vez en cuando.
No publicar en tiendas ni contratar servicios pagados sin autorización.
