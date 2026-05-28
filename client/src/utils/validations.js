import { z } from 'zod';

export const loginSchema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional()
});

export const registerSchema = z.object({
  name:            z.string().min(2, 'Name must be at least 2 characters').max(50),
  email:           z.string().email('Invalid email address'),
  password:        z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string()
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

export const taskSchema = z.object({
  title:       z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  status:      z.enum(['pending', 'in-progress', 'completed']).default('pending'),
  priority:    z.enum(['low', 'medium', 'high']).default('medium'),
  dueDate:     z.string().optional().nullable(),
  tags:        z.array(z.string()).max(10).optional()
});

export const profileSchema = z.object({
  name:   z.string().min(2, 'Name must be at least 2 characters').max(50),
  avatar: z.string().url('Must be a valid URL').optional().or(z.literal(''))
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword:     z.string().min(6, 'Must be at least 6 characters'),
  confirmPassword: z.string()
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});
