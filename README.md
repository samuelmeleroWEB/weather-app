
# Weather Mood

Aplicación meteorológica que combina previsiones detalladas, calidad del aire y recomendaciones personalizadas en una interfaz visual, interactiva y adaptable a cualquier dispositivo.

[![Demo](https://img.shields.io/badge/Live_Demo-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://weatherappui.vercel.app/)
[![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)

## Descripción

Weather Mood permite consultar las condiciones meteorológicas de diferentes ciudades mediante un dashboard que reúne información actual, previsiones, gráficos interactivos y métricas atmosféricas.

El proyecto está enfocado en ofrecer una experiencia de consulta clara, rápida y accesible, utilizando servicios meteorológicos que no requieren almacenar claves API privadas en el cliente.

## Funcionalidades

### Información meteorológica

- Condiciones actuales y sensación térmica.
- Previsión horaria y predicción de siete días.
- Temperaturas máximas y mínimas.
- Probabilidad de precipitación.
- Humedad, viento y presión atmosférica.
- Visibilidad e índice ultravioleta.
- Calidad del aire mediante el índice AQI.
- Información adaptada a la zona horaria de la ciudad consultada.

### Experiencia de usuario

- Dashboard modular con distribución Bento Grid.
- Fondos atmosféricos adaptados a las condiciones meteorológicas.
- Gráficos interactivos de evolución de temperatura.
- Búsqueda de ciudades con autocompletado.
- Geolocalización mediante los permisos del navegador.
- Historial de búsquedas y ciudades favoritas.
- Recomendaciones según las condiciones ambientales.
- Interfaz disponible en español e inglés.

### Rendimiento y accesibilidad

- Diseño responsive para móviles, tablets y escritorio.
- Skeletons de carga adaptados a la estructura del contenido.
- Gestión independiente de errores en los servicios meteorológicos.
- Cancelación de solicitudes obsoletas.
- Persistencia de preferencias mediante localStorage.
- Navegación mediante teclado y controles accesibles.
- Compatibilidad con la preferencia de movimiento reducido.

## Stack tecnológico

| Tecnología | Aplicación |
|---|---|
| React 19 | Componentes e interfaz de usuario |
| TypeScript | Tipado estático |
| Vite | Desarrollo y compilación |
| Tailwind CSS 4 | Estilos y diseño responsive |
| Framer Motion | Animaciones y transiciones |
| Recharts | Visualización interactiva de datos |
| Lucide React | Iconografía |
| localStorage | Persistencia de preferencias |
| Vercel | Despliegue |

## Servicios externos

| Servicio | Funcionalidad |
|---|---|
| Open-Meteo | Información meteorológica y previsiones |
| Open-Meteo Air Quality | Calidad del aire y datos atmosféricos |
| GeoNames | Búsqueda de localizaciones |
| BigDataCloud | Geocodificación inversa |

La aplicación utiliza servicios públicos sin necesidad de configurar claves API privadas para su ejecución local.

La disponibilidad de los datos depende de los proveedores externos y de sus respectivas condiciones y límites de uso.

## Decisiones técnicas

- Separación de componentes meteorológicos y elementos de interfaz.
- Tratamiento independiente de errores para evitar que el fallo de un servicio bloquee todo el dashboard.
- Gestión de fechas y horas según la zona horaria de la ubicación consultada.
- Recursos gráficos locales para reducir dependencias externas.
- Estados diferenciados de carga, error y ausencia de resultados.
- Diseño adaptable sin desbordamientos horizontales.

## Instalación local

### Requisitos

- Node.js compatible con la versión de Vite del proyecto.
- npm.
- Conexión a Internet para consultar los servicios meteorológicos.

### Instalación

```bash
git clone https://github.com/samuelmeleroWEB/weather-app.git
cd weather-app
npm ci
npm run dev
```

Abre la dirección indicada por Vite en la terminal.

No es necesario crear un archivo `.env` ni configurar claves API privadas.

### Compilación para producción

```bash
npm run build
```

### Vista previa de producción

```bash
npm run preview
```

### Comprobación de código

```bash
npm run lint
```

## Validación

El proyecto ha sido comprobado mediante:

- Verificación de TypeScript.
- ESLint.
- Compilación de producción.
- Pruebas de navegación y búsqueda.
- Gestión de errores de servicios externos.
- Comprobaciones de zonas horarias.
- Pruebas responsive en Chrome.

Resoluciones verificadas:

320 px · 375 px · 768 px · 1024 px · 1440 px · 1920 px

## Demo

La aplicación está disponible públicamente y no requiere registro.

**[Explorar Weather Mood](https://weatherappui.vercel.app/)**

## Autor

**Samuel Melero — Full Stack Developer**

- [Portfolio](https://portfoliosamuelmelero.vercel.app/)
- [LinkedIn](https://www.linkedin.com/in/samuel-melero-dev/)
- [GitHub](https://github.com/samuelmeleroWEB)
