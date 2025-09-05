
import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email('Invalid email format'),
  display_name: z.string().min(1, 'Display name is required').max(50, 'Display name too long'),
  avatar_url: z.string().url().optional(),
  github_username: z.string().regex(/^[a-zA-Z0-9_-]+$/, 'Invalid GitHub username').optional(),
  subscription_tier: z.enum(['free', 'pro', 'enterprise']),
  preferences: z.record(z.any()).optional(),
  created_at: z.date(),
  updated_at: z.date()
});

export const CreateUserSchema = UserSchema.omit({
  id: true,
  created_at: true,
  updated_at: true
});

export const UpdateUserSchema = CreateUserSchema.partial();

export type UserValidation = z.infer<typeof UserSchema>;
export type CreateUserValidation = z.infer<typeof CreateUserSchema>;
export type UpdateUserValidation = z.infer<typeof UpdateUserSchema>;
