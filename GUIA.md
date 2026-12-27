# Bukmi: cómo activarla (usa un computador para los pasos 1 a 4)

1. **Base de datos.** En supabase.com crea una cuenta y un proyecto gratis. Abre *SQL Editor*, pega todo `schema.sql` y pulsa *Run* (una sola vez).
2. **Conexión.** En *Project Settings > API* copia la URL y la clave pública (anon o publishable) dentro de `config.js`. Nunca pegues la clave secreta ni me envíes contraseñas.
3. **Publicar la web** (solo cuando quieras que tenga un enlace). En app.netlify.com/drop arrastra la carpeta `bukmi-app` y crea tu cuenta para conservarla.
4. **Correos.** En Supabase, *Authentication > URL Configuration*: pon tu enlace como *Site URL* y en *Redirect URLs*. El envío de correo incluido es muy limitado: antes de invitar gente, configura un SMTP propio en *Authentication*.
5. **Instalar.** iPhone: abre el enlace en Safari > Compartir > *Agregar a inicio*. Android: Chrome > menú > *Instalar app*.

## Pruebas antes de invitar
- Crear cuenta, confirmar el correo, entrar y salir.
- Recuperar la contraseña.
- Buscar un libro, guardarlo, avanzar páginas y terminarlo.
- Con dos cuentas: el diario de una no debe verse en la otra.
- Eliminar una cuenta.

## Estado y plan

**Probado en simulación (no con un proyecto real ni en un teléfono):**
- Entrar, buscar, guardar un libro, avanzar páginas, terminarlo, editar el perfil y cerrar sesión, con un servidor y un catálogo simulados.
- Permisos de la base de datos: otra cuenta no ve un diario ni una biblioteca privada; eliminar la cuenta borra sus datos.

**Programado, falta verificar con tu proyecto:** registro, correo de verificación, recuperación de contraseña, sesión persistente, eliminación de cuenta, usuario único, buscador real (Open Library), instalación en iPhone y Android.

**Crítico antes de abrir al público:** denuncia y bloqueo, términos de uso, revisión legal y de seguridad, respaldos, SMTP propio, límites contra abuso.

**Mejoras prioritarias (siguiente etapa):** foto de perfil, región, géneros y meta al registrarse, colecciones, relecturas, vista estante, modo oscuro revisado, fotos en el diario, seguidores y feed (pestaña Comunidad), tarjetas para compartir, resúmenes.

**Segunda etapa:** batallas, personalidad lectora, insignias y retos, filtros por ciudad y región, recomendaciones, escáner, Google y Apple, beneficios y Bukmi Plus.
