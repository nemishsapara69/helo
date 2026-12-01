import type { PublicProfileDTO, UserDTO } from '@shared/types';
import { ageFromDob, dateOnly, iso } from '../../lib/dates';
import type { UserRow } from './users.types';

export function toUserDTO(row: UserRow): UserDTO {
  return {
    id: row.id,
    slug: row.slug,
    display_name: row.display_name,
    email: row.email,
    dob: dateOnly(row.dob),
    age: ageFromDob(dateOnly(row.dob)),
    gender: row.gender,
    country: row.country,
    bio: row.bio,
    avatar: row.avatar,
    interests: row.interests ?? [],
    language: row.language,
    auto_translate: row.auto_translate,
    default_mode: row.default_mode,
    notifications: { email: row.notif_email, push: row.notif_push },
    marketing_consent: row.marketing_consent,
    trust_score: row.trust_score,
    created_at: iso(row.created_at),
  };
}

export function toPublicProfile(row: UserRow): PublicProfileDTO {
  return {
    slug: row.slug,
    display_name: row.display_name,
    country: row.country,
    age: ageFromDob(dateOnly(row.dob)),
    bio: row.bio,
    avatar: row.avatar,
    interests: row.interests ?? [],
    language: row.language,
    trust_score: row.trust_score,
    created_at: iso(row.created_at),
  };
}
