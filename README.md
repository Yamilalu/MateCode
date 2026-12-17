# MateCode — Organizador de tareas

MateCode es una aplicación web desarrollada con React y TypeScript que permite a los usuarios organizar sus tareas personales, administrar su progreso y recibir un resumen por correo electrónico.

La aplicación cuenta con autenticación de usuarios, almacenamiento persistente en Firebase y una interfaz responsive, adaptable a distintos dispositivos.

## Demo

**Aplicación en producción:** https://mate-code-navy.vercel.app/

**Repositorio:** https://github.com/Yamilalu/MateCode

## Funcionalidades principales

- Registro e inicio de sesión mediante email y contraseña.
- Inicio de sesión con una cuenta de Google.
- Cierre de sesión y persistencia de la sesión.
- Rutas protegidas para usuarios autenticados.
- Creación, edición y eliminación de tareas.
- Marcado de tareas como completadas o pendientes.
- Visualización de tareas asociadas al usuario autenticado.
- Envío de un resumen de tareas por correo electrónico.
- Diseño responsive para computadoras, tablets y celulares.

## Tecnologías utilizadas

- React
- TypeScript
- Vite
- React Router
- Firebase Authentication
- Cloud Firestore
- Firebase Admin SDK
- AWS SES
- Vercel
- Vitest
- React Testing Library
- Oxlint

## Estructura del proyecto

```text
MateCode/
│
├── api/
│   ├── send-email.ts
│   └── send-email.test.ts
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   │
│   ├── components/
│   │   ├── MagicIcons.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── ProtectedRoute.test.tsx
│   │
│   ├── contexts/
│   │   └── AuthContext.tsx
│   │
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Dashboard.test.tsx
│   │   ├── Login.tsx
│   │   └── Register.tsx
│   │
│   ├── services/
│   │   ├── authService.ts
│   │   ├── firebase.ts
│   │   ├── taskService.ts
│   │   └── taskService.test.ts
│   │
│   ├── test/
│   │   └── setup.ts
│   │
│   ├── types/
│   │   ├── task.ts
│   │   └── user.ts
│   │
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── .env.example
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vercel.json
├── vite.config.ts
└── README.md
```

## Instalación y ejecución local

### Requisitos

- Node.js
- npm
- Una cuenta de Firebase.
- Una cuenta de AWS con acceso a SES para utilizar el envío de correos.

### 1. Clonar el repositorio

```bash
git clone https://github.com/Yamilalu/MateCode.git
cd MateCode
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

Crear un archivo `.env.local` en la raíz del proyecto, tomando como referencia `.env.example`.

Completar las variables necesarias con las credenciales correspondientes.

**Firebase:**

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

**Firebase Admin:**

- `FIREBASE_SERVICE_ACCOUNT_BASE64`

**AWS SES:**

- `AWS_REGION`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `SES_FROM_EMAIL`

Las credenciales privadas deben mantenerse exclusivamente en el entorno del servidor. Nunca deben subirse al repositorio.

### Configurar Firebase

En Firebase Console:

1. Crear o seleccionar un proyecto.
2. Configurar una aplicación web.
3. Habilitar Email/Password en Authentication.
4. Habilitar Google como proveedor de acceso.
5. Crear la base de datos Cloud Firestore.
6. Configurar las reglas de seguridad para que cada usuario pueda acceder únicamente a sus propias tareas.

### Ejecutar la aplicación

```bash
npm run dev
```

Vite iniciará el servidor de desarrollo y mostrará la dirección local para acceder a la aplicación.

## Envío de correos electrónicos

MateCode utiliza AWS SES para enviar resúmenes de tareas.

El proceso se realiza mediante una función serverless ubicada en `api/send-email.ts`.

**Flujo de funcionamiento:**

1. El usuario solicita enviar un resumen desde el Dashboard.
2. El frontend obtiene el token de autenticación de Firebase.
3. Se realiza una solicitud POST a `/api/send-email`.
4. La función verifica el token mediante Firebase Admin.
5. Se procesa el mensaje y se envía utilizando AWS SES.

Las credenciales de AWS y Firebase Admin se mantienen del lado del servidor para evitar exponer información sensible en el frontend.

## Pruebas y validaciones

El proyecto incluye pruebas automatizadas para comprobar el funcionamiento de sus principales componentes, servicios y funciones.

Las pruebas se realizan utilizando Vitest y React Testing Library.

**Ejecutar todas las pruebas:**

```bash
npm run test -- --run
```

**Ejecutar el análisis de código:**

```bash
npm run lint
```

**Generar la versión de producción:**

```bash
npm run build
```

### Resultados de las pruebas

Se realizaron pruebas para verificar:

- El funcionamiento de los servicios de tareas.
- La protección de rutas para usuarios autenticados.
- Los estados de carga, error y visualización del Dashboard.
- La creación, finalización y eliminación de tareas.
- La validación de solicitudes y el manejo de errores en el envío de correos.

**Resultado de la última ejecución:**

- 4 archivos de pruebas ejecutados.
- 26 pruebas aprobadas.
- 0 pruebas fallidas.

También se verificó la compilación de producción mediante TypeScript y Vite.

## Despliegue

La aplicación está desplegada en Vercel y conectada al repositorio de GitHub.

Para realizar un nuevo despliegue:

1. Conectar el repositorio de GitHub con Vercel.
2. Configurar las variables de entorno necesarias en el proyecto.
3. Verificar la configuración de las funciones serverless.
4. Realizar el despliegue.
5. Comprobar el funcionamiento de la autenticación, las tareas y el envío de correos en producción.

## Uso de herramientas de Inteligencia Artificial

Durante el desarrollo de MateCode utilicé ChatGPT y Antigravity como herramientas de apoyo para investigar, resolver dudas técnicas, analizar errores y realizar mejoras en la aplicación.

**ChatGPT** fue utilizado principalmente para comprender conceptos, analizar problemas, evaluar alternativas y acompañar el proceso de aprendizaje.

**Antigravity** se utilizó como asistente de desarrollo para trabajar sobre los archivos del proyecto, implementar algunos cambios y realizar ajustes en el código.

### Ejemplos de prompts utilizados

A continuación, se muestran algunos ejemplos representativos de las instrucciones utilizadas durante el desarrollo:

**1. Diseño e identidad visual**

> Quiero renovar el diseño visual de MateCode. Busco una estética femenina, profesional y cálida, combinando verde salvia, verde bosque, rosa viejo y beige. Evitá utilizar el blanco puro y aplicá la paleta de manera coherente en fondos, tarjetas, botones y formularios, manteniendo la funcionalidad existente.

**2. Edición de tareas**

> Quiero incorporar la posibilidad de editar las tareas desde el Dashboard. Necesito que el usuario pueda modificar una tarea existente sin tener que eliminarla y crearla nuevamente. Mantené el diseño actual y respetá las operaciones existentes con Firestore.

**3. Autenticación**

> Necesito revisar la implementación de autenticación con Firebase en React y TypeScript, contemplando el registro, inicio de sesión, cierre de sesión y persistencia de la sesión del usuario. Quiero mantener una estructura organizada y manejar correctamente los errores.

**4. Pruebas**

> Ayudame a configurar Vitest y React Testing Library para realizar pruebas de los componentes y servicios principales de la aplicación, contemplando tanto los casos exitosos como los errores.

### Participación y validación

La Inteligencia Artificial fue utilizada como herramienta de acompañamiento, no como reemplazo del trabajo de desarrollo.

Las sugerencias recibidas fueron revisadas, adaptadas y probadas durante el proceso. Las decisiones sobre las funcionalidades, la organización, el diseño y el comportamiento de MateCode se fueron tomando a medida que avanzaba el proyecto.

El uso de estas herramientas también formó parte del aprendizaje, permitiéndome comprender mejor las tecnologías utilizadas y adquirir experiencia en la resolución de problemas reales.

---

**MateCode — Proyecto desarrollado con React y TypeScript.**