# SMT Panel Móvil

Aplicación móvil para reportar y atender **paros de máquina** en líneas de manufactura electrónica (SMT, IMT y MICOM).
Proyecto Integrador, etapa 3, de la materia *Solución de programación móvil* (Universidad del Valle de México).

> Los catálogos y datos de la app son de ejemplo. No contienen información confidencial de ninguna empresa.

## Funcionalidad (CRUD sobre Cloud Firestore)

| Operación | Quién | Qué hace |
| --- | --- | --- |
| **Agregar** | Líder de línea | Reporta un paro: línea, máquina, tipo de falla y comentario. |
| **Recuperar** | Todos | Lista de paros en tiempo real (activos, cerrados, todos) y detalle con cronómetro. |
| **Actualizar** | Líder / Técnico | El líder corrige su reporte; el técnico acepta la falla y la cierra con causa y diagnóstico. |
| **Borrar** | Líder | Elimina un reporte erróneo propio que aún no se atiende. |

Se calculan los tiempos de **respuesta** (reporte → aceptación), **reparación** (aceptación → cierre) y **tiempo perdido** (reporte → cierre).

## Tecnología

- React Native + Expo SDK 58, TypeScript y Expo Router (navegación por archivos).
- Firebase Authentication (correo y contraseña) y Cloud Firestore (base de datos en la nube).
- Reglas de seguridad de Firestore por rol y estado: [`firestore.rules`](firestore.rules).

## Estructura

```
src/
├─ app/                 # pantallas (Expo Router)
│  ├─ _layout.tsx       # sesión y rutas protegidas
│  ├─ login.tsx         # inicio de sesión
│  ├─ index.tsx         # lista de paros (Recuperar)
│  ├─ reportar.tsx      # reportar paro (Agregar)
│  └─ paro/[id].tsx     # detalle (Actualizar y Borrar)
├─ components/          # botón, selector de opciones, estado
├─ constants/           # paleta y catálogos
├─ context/             # contexto de autenticación
└─ lib/                 # conexión a Firebase y operaciones CRUD
```

## Cómo ejecutarlo

1. Instala Node.js 22.13 o más reciente.
2. `npm install`
3. Copia `.env.example` como `.env` y llena los valores de tu app web de Firebase.
4. En Firestore crea la colección `usuarios` con un documento por usuario (id = UID) con los campos `nombre` y `rol` (`lider` o `tecnico`).
5. Publica las reglas de `firestore.rules` en la consola de Firebase.
6. `npx expo start` y abre la app con Expo Go o un emulador de Android.

## Seguridad

- La configuración de Firebase vive en `.env`, que no se sube al repositorio.
- Las reglas niegan todo por defecto y solo permiten, por rol, los campos y cambios de estado exactos de cada operación.
- Las horas las asigna el servidor (`serverTimestamp`), no el celular.
- Los mensajes de error no revelan si un correo existe.
