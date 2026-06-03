# Game Store (landing + subida de APK)

Frontend estático que permite subir APKs, imagen y metadatos, y muestra valoraciones y descargas usando Firebase.

Pasos rápidos:

1. Crear un proyecto Firebase en https://console.firebase.google.com
2. Habilitar: Firestore (modo de pruebas para iniciar), Storage y Authentication (anon.)
3. Copiar la configuración del proyecto y crear `js/firebase-config.js` con la constante `firebaseConfig` (usa `js/firebase-config.example.js` como plantilla).
4. Subir el repositorio a GitHub y activar GitHub Pages desde la rama `main` (Settings → Pages → main branch).

Notas de seguridad:
- No expongas tokens de administrador en el frontend. La configuración de Firebase (apiKey, projectId, etc.) es pública por diseño, pero controla reglas de Storage y Firestore para evitar abusos.

Deploy local rápido:

```bash
# desde la raíz del repo
python3 -m http.server 8000
# luego abrir http://localhost:8000
```

Reglas mínimas sugeridas (ejemplo para pruebas, ajustar para producción):

Firestore (modo pruebas): permitir lectura/escritura provisoria.
Storage: permitir subir sólo desde clientes autenticados (anon sign-in está activado en este ejemplo).

Preparación para publicar en Google Play
--------------------------------------

1. Usa un `package name` único (ej: `com.tudominio.miapp`). El formulario ya permite especificarlo.
2. Google Play requiere Android App Bundle (`.aab`) para nuevas apps; considera exportar `.aab` en lugar de `.apk` desde Android Studio.
3. Firma de la app: crea una clave de firma (keystore) y firma el `.aab` con la clave de lanzamiento; sigue Play App Signing para mayor seguridad.
4. Incrementa `versionCode` y ajusta `versionName` antes de cada subida; el formulario captura `versionName`.
5. Prepara assets de store: icono de alta resolución, capturas de pantalla (portrait/landscape según categoría), descripción completa y política de privacidad (URL).
6. Crea una cuenta de desarrollador en Google Play Console (pago único) y configura Play App Signing, política de contenido y métodos de pago si la app usará compras.
7. Test: usa tracks internos/alfa/beta para probar antes de publicar en producción.
8. Cumplimiento: completa el cuestionario de clasificación de contenido y la ficha de privacidad.

Sugerencia de flujo con este repositorio:
- Sube aquí tus builds (`.aab`) y metadatos para que testers descarguen desde GitHub Pages.
- Cuando estés listo para publicar, descarga el `.aab` desde Firebase Storage y súbelo manualmente a Play Console.

