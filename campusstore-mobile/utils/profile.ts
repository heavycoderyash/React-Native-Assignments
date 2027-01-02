import type { User } from '@supabase/supabase-js';

export type ProfileDetails = {
  name: string;
  email: string;
  initials: string;
  memberSince: string;
};

// First letters of the first and last word: "Asha Devi Rao" → "AR".
export function getInitials(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const last = words.length > 1 ? words[words.length - 1] : '';
  return ((Array.from(words[0])[0] ?? '') + (Array.from(last)[0] ?? '')).toUpperCase();
}

export function formatJoinDate(value: string | undefined): string {
  const date = new Date(value ?? '');
  if (Number.isNaN(date.getTime())) return 'Not available';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

// For display only. Users can edit their own metadata, so it must never decide permissions.
export function toProfileDetails(
  user: Pick<User, 'email' | 'created_at' | 'user_metadata'>,
): ProfileDetails {
  const metadataName: unknown = user.user_metadata?.full_name;
  const name = typeof metadataName === 'string' ? metadataName.trim() : '';
  return {
    name: name || 'CampusStore student',
    email: user.email || 'No email on this account',
    initials: getInitials(name || user.email || ''),
    memberSince: formatJoinDate(user.created_at),
  };
}
