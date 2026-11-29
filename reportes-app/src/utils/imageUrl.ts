import { API_ORIGIN } from '../constants/config';

/** La API guarda rutas relativas (/uploads/archivo.jpg); aquí se arma la URL completa */
export function imageUrl(ruta: string | null | undefined): string | undefined {
  if (!ruta) return undefined;
  if (/^(https?:|file:|content:)/.test(ruta)) return ruta;
  return `${API_ORIGIN}${ruta.startsWith('/') ? '' : '/'}${ruta}`;
}