# Fitness — Mohamed Oundouh

Aplicación web personal (PWA) para registrar **gimnasio**, **salud** y ver **estadísticas**. Todos los datos se guardan en tu dispositivo (IndexedDB); no hay servidor ni cuenta.

## Repositorio Origin

- **URL:** https://origin.cursor.com/git/mohamed-oundouh/tmp-73b29f5c3aaddc6f

## Desarrollo local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
npm run preview
```

## Despliegue en GitHub Pages

Este proyecto incluye el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Para publicarlo en GitHub:

1. Crea un repositorio en GitHub (por ejemplo `mohamedoundouh/fitness-app`).
2. Añade el remoto y sube `main`:
   ```bash
   git remote add github git@github.com:mohamedoundouh/fitness-app.git
   git push -u github main
   ```
3. En el repo de GitHub: **Settings → Pages → Build and deployment** → origen **GitHub Actions**.
4. Tras el primer push, el workflow desplegará `dist/`. La URL será:
   `https://<usuario>.github.io/<nombre-del-repo>/`

Si solo usas Origin, puedes servir la carpeta `dist/` con cualquier hosting estático; ajusta `VITE_BASE_PATH` al publicar en un subdirectorio.

## Instalar en el móvil (PWA)

1. Abre la URL desplegada en Safari (iOS) o Chrome (Android).
2. **iOS:** botón Compartir → **Añadir a la pantalla de inicio**.
3. **Android:** menú (⋮) → **Instalar aplicación** o **Añadir a la pantalla principal**.

La app funciona sin conexión para la interfaz una vez cargada; los datos siguen en tu teléfono.

## Funciones

- **Gimnasio:** días de entreno, catálogo de ejercicios por grupo muscular, series con repeticiones y kg.
- **Salud:** perfil (altura, grasa base), registro diario de peso, macros y calorías.
- **Estadísticas:** gráficos de peso, frecuencia semanal, volumen y macros.

## Stack

Vite, React, TypeScript, Tailwind CSS, lucide-react, recharts, vite-plugin-pwa, idb (IndexedDB).