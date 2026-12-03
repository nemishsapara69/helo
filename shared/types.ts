export type Gender = 'male' | 'female' | 'non-binary';
export type CallMode = 'video' | 'audio' | 'text';
export type StoryPrivacy = 'public' | 'community';
export type ReportStatus = 'open' | 'resolved' | 'dismissed';
export type FriendStatus = 'pending' | 'accepted' | 'declined' | 'blocked';

export interface Notifications {
  email: boolean;
  push: boolean;
}

/** Public shape returned by every auth/profile endpoint. Never contains password_hash. */
export interface UserDTO {
  id: string;
  slug: string;
  display_name: string;
  email: string;
  dob: string;
  age: number;
  gender: Gender;
  country: string;
  bio: string;
  avatar: string;
  interests: string[];
  language: string;
  auto_translate: boolean;
  default_mode: string;
  notifications: Notifications;
  marketing_consent: boolean;
  trust_score: number;
  created_at: string;
}

export interface PublicProfileDTO {
  slug: string;
  display_name: string;
  country: string;
  age: number;
  bio: string;
  avatar: string;
  interests: string[];
  language: string;
  trust_score: number;
  created_at: string;
}

export type CommunityProfileDTO = Pick<PublicProfileDTO, 'slug' | 'display_name' | 'country' | 'avatar'>;

export interface StoryDTO {
  id: string;
  author_name: string;
  author_handle: string;
  category: string;
  title: string;
  caption: string;
  media_url: string;
  privacy: StoryPrivacy;
  created_at: string;
  location: string;
}

export interface ReportDTO {
  id: string;
  session_id: string | null;
  reporter_id: string | null;
  reported_user_id: string | null;
  reported_name: string;
  reason: string;
  details: string;
  status: ReportStatus;
  created_at: string;
  resolved_at?: string | null;
}

export interface AdminUserRow {
  id: string;
  display_name: string;
  email: string;
  country: string;
  trust_score: number;
  banned: boolean;
  created_at: string;
}

export interface AdminStats {
  active_sessions: number;
  waiting_queue: number;
  open_reports: number;
  resolved_today: number;
  online_users: number;
}

export interface MatchPartner {
  id: string;
  display_name: string;
  age: number;
  country: string;
  language: string;
  trust_score: number;
  interests: string[];
  avatar: string;
}

export interface MatchedPayload {
  session_id: string;
  is_initiator: boolean;
  mode: string;
  call_mode: CallMode;
  shared_interests: string[];
  other_user: MatchPartner;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner';
  senderName: string;
  text: string;
  translatedText?: string;
  translatedTo?: string;
  timestamp: string;
}

export interface ApiError {
  error: string;
}

export interface IceServerConfig {
  urls: string | string[];
  username?: string;
  credential?: string;
}
