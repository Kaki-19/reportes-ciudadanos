import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EditReportScreen } from '../screens/reports/EditReportScreen';
import { ReportDetailScreen } from '../screens/reports/ReportDetailScreen';
import { AppTabs } from './AppTabs';
import type { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

/** Navegación del rol Ciudadano: pestañas + pantallas de detalle y edición encima */
export function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="AppTabs" component={AppTabs} options={{ headerShown: false }} />
      <Stack.Screen name="DetalleReporte" component={ReportDetailScreen} options={{ title: 'Detalle del reporte' }} />
      <Stack.Screen name="EditarReporte" component={EditReportScreen} options={{ title: 'Editar reporte' }} />
    </Stack.Navigator>
  );
}