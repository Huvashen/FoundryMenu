export type UserRole = 'Admin' | 'Customer';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  token?: string;
}