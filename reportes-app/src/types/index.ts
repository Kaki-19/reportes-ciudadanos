// Los tipos reflejan los DTOs de la API (ReportesApi/DTOs)

export type Rol = 'Ciudadano' | 'Administrador';

export interface User {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
}

export interface AuthResponse {
  token: string;
  expiraEn: string;
  usuario: User;
}

export interface LoginRequest {
  correo: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  correo: string;
  password: string;
}

export interface Category {
  id: number;
  nombre: string;
  descripcion: string | null;
  activa: boolean;
}

export interface Status {
  id: number;
  nombre: string;
  color: string;
}

/** Formato estándar de error que devuelve la API */
export interface ApiError {
  success: false;
  message: string;
  errors: string[];
}

export interface Report {
  id: number;
  folio: string;
  titulo: string;
  descripcion: string;
  categoria: { id: number; nombre: string };
  estado: Status;
  latitud: number;
  longitud: number;
  direccion: string | null;
  fotoUrl: string;
  usuarioNombre: string;
  fechaCreacion: string;
  fechaActualizacion: string | null;
  /** true mientras el reporte está Pendiente */
  editable: boolean;
}

export interface HistoryEntry {
  id: number;
  estadoAnterior: Status | null;
  estadoNuevo: Status;
  usuarioNombre: string;
  comentario: string | null;
  fecha: string;
}

export interface ReportDetail extends Report {
  historial: HistoryEntry[];
}

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

/** Lo que el formulario manda al servicio para crear o editar */
export interface ReportPayload {
  titulo: string;
  descripcion: string;
  categoriaId: number;
  latitud: number;
  longitud: number;
  direccion?: string | null;
  /** uri local de la foto; en edición puede omitirse para conservar la actual */
  fotoUri?: string | null;
}