import type { Gender } from '@shared/types';

export interface UserRow {
  id: string;
  slug: string;
  email: string;
  display_name: string;
  password_hash: string;
  dob: string;
  gender: Gender;
  country: string;
  bio: string;
  avatar: string;
  interests: string[];
  language: string;
  auto_translate: boolean;
  default_mode: string;
  notif_email: boolean;
  notif_push: boolean;
  marketing_consent: boolean;
  trust_score: number;
  banned: boolean;
  banned_reason: string | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
  email_verified_at: Date | null;
  account_status: string;
}

export interface CreateUserInput {
  slug: string;
  display_name: string;
  email: string;
  password_hash: string;
  dob: string;
  gender: Gender;
  country: string;
  interests: string[];
  language: string;
  marketing_consent: boolean;
  avatar: string;
}

export interface ProfilePatch {
  display_name?: string;
  gender?: Gender;
  country?: string;
  bio?: string;
  avatar?: string;
  interests?: string[];
  language?: string;
  auto_translate?: boolean;
  default_mode?: string;
  notif_email?: boolean;
  notif_push?: boolean;
}

export interface AdminUserRow {
  id: string;
  display_name: string;
  email: string;
  country: string;
  trust_score: number;
  banned: boolean;
  created_at: Date;
}
