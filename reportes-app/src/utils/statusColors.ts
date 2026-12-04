import type { Status } from '../types';

/** Catálogo fijo de estados (mismos Id y colores que la tabla Estados de la base de datos) */
export const ESTADOS: Status[] = [
  { id: 1, nombre: 'Pendiente', color: '#F59E0B' },
  { id: 2, nombre: 'En revisión', color: '#3B82F6' },
  { id: 3, nombre: 'En proceso', color: '#8B5CF6' },
  { id: 4, nombre: 'Resuelto', color: '#10B981' },
  { id: 5, nombre: 'Rechazado', color: '#EF4444' },
];

/** Color de fondo suave para la etiqueta del estado (el color con transparencia) */
export const softColor = (hex: string) => `${hex}22`;

/** Estados finales: un reporte Resuelto o Rechazado ya no cambia */
export const ESTADOS_FINALES = [4, 5];

/** Estados a los que el administrador puede mover un reporte (nunca de regreso a Pendiente) */
export function siguientesEstados(actualId: number): Status[] {
  if (ESTADOS_FINALES.includes(actualId)) return [];
  return ESTADOS.filter((e) => e.id !== 1 && e.id !== actualId);
}