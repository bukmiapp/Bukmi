# Bukmi: estado al 27-12-2026 (madrugada)

## Dónde está todo
- App: https://bukmiapp.github.io/Bukmi/ (GitHub Pages, rama `main`)
- Base de datos: Supabase, proyecto `pqzzigeilbhhgmmuvqvv` (plan gratis). Los `.sql` del repo ya están aplicados.
- Google Cloud: proyecto `bukmiapp`, acceso con Google publicado. Confirmación de correo apagada.
- Código: `app.js` (pantallas), `social.js` (seguidores), `juegos.js` (librería 3D y batalla), `resumen.js` (Mi año lector), `index.html` (estilos), `sw.js` (subir la versión de caché al cambiar archivos).

## Ya funciona
Inicio y perfil renovados, buscador, biblioteca con corazón, formato (papel/digital/audio), librería 3D, batalla,
lista de deseos, Para ti, Mi año lector, saludo de entrada, flecha volver, foto con zoom, logros,
editar perfil con club de lectura, seguidores con bloquear y denunciar, género Desarrollo profesional.

## Falta probar en el teléfono
- Seguirse con una segunda persona real
- Para ti con los catálogos reales
- Compartir imagen a Instagram (abrir Historias directo no es posible en una app web; alternativa: Guardar imagen y subirla)

## Ideas propuestas, sin ejecutar
Reto Lector 2027 (recomendado), cita a ciegas con un libro (recomendado), frases favoritas, canción por libro,
cápsula del tiempo, gemelo literario, botón para abrir Historias de Instagram.

## Pendiente de decidir
- Estilos a elección del usuario: las muestras no convencieron
- App siempre clara aunque el teléfono esté en modo oscuro
- Si "Quiero leer" debe ser totalmente privado en perfiles públicos
- Dominio propio (para recuperar la clave por correo)
- De qué trata "El juego del sexo" (quedó sin género)

## Antes de crecer o cobrar
Revisión legal de privacidad y términos, correo propio, alojamiento apto para negocio, medio de pago,
inicio de actividades. Revisar la tabla `reports` en Supabase de vez en cuando.
No publicar en tiendas ni contratar servicios pagados sin autorización.
