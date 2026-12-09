# Reporte Ciudadano – App móvil

React Native + Expo SDK 58 · TypeScript · React Navigation 7 · Zustand · Axios · React Hook Form + Zod · react-native-maps · expo-image-picker · expo-location · expo-secure-store

## Correr en desarrollo

```powershell
npm install
copy .env.example .env
```

Edita `.env` con la URL de la API:

| Dónde corre la app | Valor |
|---|---|
| Emulador de Android Studio | `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api` |
| Celular con Expo Go (misma red Wi-Fi) | `EXPO_PUBLIC_API_URL=http://<IP-de-la-PC>:5000/api` |

```powershell
npx expo start
```

Presiona **a** para abrirla en el emulador o escanea el QR con **Expo Go**.

> La API debe estar corriendo antes. No uses `localhost`: desde el emulador o el celular, `localhost` es el propio dispositivo.

**Problemas comunes**
- *"Port 8081 is being used"*: responde `n`, ejecuta `Stop-Process -Name node -Force` y vuelve a correr `npx expo start`.
- *La app no se abre sola en el emulador*: abre Expo Go → *Enter URL manually* → `exp://10.0.2.2:8081`.
- *El GPS del emulador marca otra ciudad*: Extended Controls (⋯) → Location → busca la ubicación → Set Location.

## Estructura

```
src/
├── screens/      auth/ (Login, Registro), reports/ (Mapa, Mis reportes, Nuevo, Detalle, Editar),
│                 admin/ (Reportes, Detalle admin, Categorías, Formulario de categoría), ProfileScreen
├── components/   ReportForm, PhotoPicker, LocationPicker, CategoryPicker, FilterBar, ReportCard,
│                 ReportDetailView, StatusChip, StatusTimeline, StatusChangeForm, StatsSummary, MapPin,
│                 FormInput, PrimaryButton, PlaceholderScreen
├── services/     api.ts (Axios + JWT), authService, categoryService, reportService, adminService
├── store/        authStore (sesión y token), filtersStore (filtros)
├── navigation/   RootNavigator, AuthStack, AppStack/AppTabs (ciudadano), AdminStack (administrador)
├── types/        Tipos que reflejan los DTOs de la API
├── utils/        validators (Zod), statusColors, formatDate, imageUrl
└── constants/    config (URL de la API), theme
```

Reglas de la arquitectura: las pantallas no hacen llamadas HTTP directas (usan `services/`) y los componentes no conocen la API (reciben los datos por props).

## Navegación por rol

```
RootNavigator
├── Sin sesión    → AuthStack: Login ⇄ Registro
├── Ciudadano     → Pestañas: Mapa · Mis reportes · Nuevo reporte · Perfil
│                   (encima: Detalle del reporte → Editar)
└── Administrador → Pestañas: Reportes · Categorías · Perfil
                    (encima: Gestionar reporte · Formulario de categoría)
```