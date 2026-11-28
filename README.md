# CosechaDirecta GT · Sitio web del proyecto empresarial

Sitio del emprendimiento **CosechaDirecta GT** para el curso de Emprendimiento (Universidad Da Vinci de Guatemala), con una **simulación funcional de la aplicación**.

- `index.html`: sitio con las 7 secciones de la guía (Inicio, Problema, Proyecto, Canvas, Marketing, Pitch y Conclusiones).
- `simulador.html`: prototipo interactivo con 4 vistas conectadas:
  - **App del consumidor:** catálogo, filtros, trazabilidad QR, canasta, entrega y pago simulado.
  - **Productor por WhatsApp:** publicar cosecha, mandar audio y consultar ventas.
  - **Punto de acopio:** recibir, pesar, etiquetar y pagar al productor.
  - **Panel de control:** ventas, comisión, reparto de cada Q100, pedidos y productores en tiempo real.

Es un sitio 100 % estático (HTML, CSS y JavaScript): no necesita servidor, base de datos ni compilación. La simulación guarda su estado en el navegador (`localStorage`); el botón **Reiniciar** la deja como nueva.

## Estructura

```
index.html            Sitio principal
simulador.html        Simulación de la app y dashboard
render.yaml           Configuración para Render (sitio estático)
assets/
  css/site.css        Estilos del sitio
  css/app.css         Estilos del simulador
  js/site.js          Menú, animaciones y video del pitch
  js/app.js           Lógica del simulador
  img/                Logo, prototipo, Canvas, post de lanzamiento
  canvas-cosechadirecta.pdf
```

## Pendientes antes de entregar

1. **Foto personal:** guardala como `assets/img/foto.jpg` (vertical, unos 800 × 1000 px). Mientras no exista se muestra un marcador con las iniciales.
2. **Video del pitch:** subilo a YouTube (puede ser “No listado”) y pegá su ID en la primera línea de `assets/js/site.js`:
   ```js
   const PITCH_YOUTUBE_ID = 'AbC123xyz';
   ```
3. Revisá la biografía y la cita de la sección 1 para que suenen a vos.

## Ver el sitio en tu computadora

```bash
python3 -m http.server 8000
# abrí http://localhost:8000
```

## Publicar en Render

1. Entrá a <https://dashboard.render.com> e iniciá sesión con GitHub.
2. **New + → Static Site**.
3. Elegí el repositorio `SamuelRM25/emprendimiento` (si no aparece, tocá *Configure account* y dale acceso a Render).
4. Configuración:
   - **Name:** `cosechadirecta-gt`
   - **Branch:** `main`
   - **Root Directory:** vacío
   - **Build Command:** vacío
   - **Publish Directory:** `.`
5. **Create Static Site**. En uno o dos minutos queda en `https://cosechadirecta-gt.onrender.com`.

Cada `git push` a `main` vuelve a publicar el sitio automáticamente.

> Alternativa: **New + → Blueprint** y elegí el repositorio; Render lee `render.yaml` y crea el sitio solo.

---
© 2026 Oscar Samuel Ramírez Martínez · Proyecto académico. Los nombres de productores y los datos del simulador son ilustrativos.
