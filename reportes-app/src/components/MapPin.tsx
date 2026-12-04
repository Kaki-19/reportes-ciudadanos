import { Marker } from 'react-native-maps';
import type { MapReport } from '../types';

/** Pin del mapa con el color del estado del reporte; al tocar su globo se abre el detalle */
export function MapPin({ report, onOpen }: { report: MapReport; onOpen: (r: MapReport) => void }) {
  return (
    <Marker
      coordinate={{ latitude: Number(report.latitud), longitude: Number(report.longitud) }}
      pinColor={report.estado.color}
      title={report.titulo}
      description={`${report.categoria.nombre} · ${report.estado.nombre}${report.esPropio ? ' · Ver detalle' : ''}`}
      onCalloutPress={() => onOpen(report)}
    />
  );
}