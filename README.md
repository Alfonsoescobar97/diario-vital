# 📓 Diario Vital

Tu ritual diario de bienestar y crecimiento personal.

## ¿Qué es?

Una app de journaling diario inspirada en el 5 Minute Journal, con seguimiento de ánimo, sueño, energía, alimentación y ejercicio. Incluye reportes semanales/mensuales con correlaciones inteligentes.

## Funcionalidades

- **Ritual Matutino**: horas de sueño, estado de ánimo (1-5), energía (1-5), gratitudes, intención del día, afirmación, desafío diario
- **Ritual Nocturno**: 3 cosas increíbles del día, reflexión de mejora, alimentación, ejercicio
- **Frase motivadora** que cambia cada día
- **Racha** de días consecutivos
- **Reportes** semanales y mensuales con promedios y gráficos
- **Correlaciones** inteligentes (sueño→ánimo, ejercicio→ánimo, alimentación→energía)
- **Modo oscuro** automático

## Cómo correr localmente

```bash
npm install
npm run dev
```

## Desplegar en Vercel

1. Sube este repo a GitHub
2. Ve a [vercel.com](https://vercel.com) y conecta tu cuenta de GitHub
3. Importa el repositorio
4. Vercel detecta Vite automáticamente. Click en **Deploy**
5. ¡Listo! Tu app estará en `tu-proyecto.vercel.app`

## Cómo hacer cambios

1. Edita los archivos en `src/`
2. Prueba localmente con `npm run dev`
3. Haz commit y push a GitHub
4. Vercel actualiza automáticamente en segundos

## Estructura

```
src/
  App.jsx      → Componente principal con toda la lógica
  index.css    → Estilos globales y componentes
  main.jsx     → Entry point de React
```

## Tech Stack

- React 18
- Vite
- localStorage (los datos se guardan en el navegador de cada usuario)
