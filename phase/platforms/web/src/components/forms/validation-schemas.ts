import { z } from 'zod';

// Common validation messages
const messages = {
  required: (field: string) => `${field} is required`,
  email: 'Please enter a valid email address',
  passwordMin: 'Password must be at least 8 characters long',
  passwordMax: 'Password must be less than 100 characters',
  passwordMatch: 'Passwords do not match',
  nameMin: 'Name must be at least 2 characters long',
  nameMax: 'Name must be less than 50 characters',
};

// Email validation schema
export const emailSchema = z
  .string()
  .min(1, messages.required('Email'))
  .email(messages.email)
  .transform((val) => val.toLowerCase().trim());

// Password validation schema
export const passwordSchema = z
  .string()
  .min(8, messages.passwordMin)
  .max(100, messages.passwordMax);

// Name validation schema
export const nameSchema = z
  .string()
  .min(2, messages.nameMin)
  .max(50, messages.nameMax)
  .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes')
  .transform((val) => val.trim());

// Login form validation schema
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, messages.required('Password')),
  rememberMe: z.boolean().optional(),
});

// Register form validation schema
export const registerSchema = z
  .object({
    firstName: nameSchema,
    lastName: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, messages.required('Confirm Password')),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: 'You must accept the terms and conditions',
    }),
    allowMarketing: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: messages.passwordMatch,
    path: ['confirmPassword'],
  });

// Password reset form validation schema
export const passwordResetSchema = z.object({
  email: emailSchema,
});

// Type definitions for form data
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type PasswordResetFormData = z.infer<typeof passwordResetSchema>;