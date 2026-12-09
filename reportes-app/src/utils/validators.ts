import { z } from 'zod';

// Mismas reglas que las Data Annotations del backend (RNF-06: validar en cliente y servidor)

export const loginSchema = z.object({
  correo: z.string().trim().min(1, 'El correo es obligatorio').email('Correo no válido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

export const registerSchema = z
  .object({
    nombre: z.string().trim().min(2, 'Mínimo 2 caracteres').max(100, 'Máximo 100 caracteres'),
    correo: z.string().trim().min(1, 'El correo es obligatorio').email('Correo no válido').max(150),
    password: z
      .string()
      .min(8, 'Mínimo 8 caracteres')
      .max(64, 'Máximo 64 caracteres')
      .regex(/[A-Za-z]/, 'Debe incluir al menos una letra')
      .regex(/[0-9]/, 'Debe incluir al menos un número'),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;

// Formulario de reporte (mismas reglas que ReporteCreateDto en el backend)
export const reportSchema = z.object({
  titulo: z.string().trim().min(5, 'Mínimo 5 caracteres').max(120, 'Máximo 120 caracteres'),
  descripcion: z.string().trim().min(10, 'Mínimo 10 caracteres').max(1000, 'Máximo 1000 caracteres'),
  categoriaId: z.number({ message: 'Selecciona una categoría' }).int().min(1, 'Selecciona una categoría'),
  direccion: z.string().trim().max(250, 'Máximo 250 caracteres').optional(),
});

export type ReportForm = z.infer<typeof reportSchema>;

// Cambio de estado del administrador (mismas reglas que CambiarEstadoDto)
export const statusChangeSchema = z.object({
  comentario: z.string().trim().min(5, 'Mínimo 5 caracteres').max(500, 'Máximo 500 caracteres'),
});
export type StatusChangeForm = z.infer<typeof statusChangeSchema>;

// Formulario de categoría (mismas reglas que CategoriaCreateDto / CategoriaUpdateDto)
export const categorySchema = z.object({
  nombre: z.string().trim().min(3, 'Mínimo 3 caracteres').max(60, 'Máximo 60 caracteres'),
  descripcion: z.string().trim().max(200, 'Máximo 200 caracteres').optional(),
});
export type CategoryForm = z.infer<typeof categorySchema>;