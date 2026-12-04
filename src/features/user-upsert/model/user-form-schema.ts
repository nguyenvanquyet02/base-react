import * as z from 'zod';

import { type User, USER_ROLES, USER_STATUSES, type UserDraft } from '@/entities/user';

/** Giới hạn khớp với `UserInput` trong openapi.yaml. */
export const userFormSchema = z.object({
  // min(1) đứng trước để ô trống báo "bắt buộc" thay vì "tối thiểu 2 ký tự"
  name: z.string().trim().min(1).min(2).max(100),
  email: z.string().trim().min(1).pipe(z.email()),
  role: z.enum(USER_ROLES),
  status: z.enum(USER_STATUSES),
});

export type UserFormInput = z.input<typeof userFormSchema>;
export type UserFormValues = z.output<typeof userFormSchema>;

const EMPTY_USER: UserDraft = { name: '', email: '', role: 'staff', status: 'active' };

export function toUserFormValues(user?: User): UserFormInput {
  const { name, email, role, status } = user ?? EMPTY_USER;
  return { name, email, role, status };
}
