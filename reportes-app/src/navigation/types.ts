import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppTabsParamList = {
  Mapa: undefined;
  MisReportes: undefined;
  NuevoReporte: undefined;
  Perfil: undefined;
};

// Stack del ciudadano: las pestañas son la raíz y encima se abren el detalle y la edición
export type AppStackParamList = {
  AppTabs: NavigatorScreenParams<AppTabsParamList>;
  DetalleReporte: { id: number };
  EditarReporte: { id: number };
};

export type AdminTabsParamList = {
  TodosReportes: undefined;
  Categorias: undefined;
  PerfilAdmin: undefined;
};

// En la semana 4 se agregan aquí: DetalleAdmin y FormCategoria
export type AdminStackParamList = {
  AdminTabs: NavigatorScreenParams<AdminTabsParamList>;
};