'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { CommunityProfileDTO } from '@shared/types';
import { PersonAvatar } from '@/components/ui/Avatar';
import { apiRequest } from '@/lib/api';
import { COMMUNITY_PEOPLE } from './homeData';
import styles from './PeopleMarquee.module.css';

const REFRESH_MS = 30_000;

export function PeopleMarquee({ onPerson }: { onPerson: (mode: string) => void }) {
  const [profiles, setProfiles] = useState<CommunityProfileDTO[]>([]);

  useEffect(() => {
    let timer: number;
    const controller = new AbortController();

    async function refreshProfiles() {
      try {
        if (!document.hidden) {
          const result = await apiRequest<{ profiles: CommunityProfileDTO[] }>('/api/users/community/recent', {
            signal: controller.signal,
          });
          if (!controller.signal.aborted) setProfiles(result.profiles);
        }
      } catch {
        // Keep the last successful list, or the example cards, during a network interruption.
      } finally {
        if (!controller.signal.aborted) timer = window.setTimeout(refreshProfiles, REFRESH_MS);
      }
    }

    void refreshProfiles();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  const examples = COMMUNITY_PEOPLE.slice(0, Math.max(0, COMMUNITY_PEOPLE.length - profiles.length));

  return (
    <div role="group" aria-label="People on Helo" className="min-w-0">
      <div className={styles.viewport}>
        <div className={styles.track}>
          {[false, true].map((copy) => (
            <div
              key={copy ? 'copy' : 'original'}
              aria-hidden={copy || undefined}
              className={`${styles.group} ${copy ? styles.copy : ''}`}
            >
              {examples.map((person) => (
                <button
                  key={person.slug}
                  type="button"
                  tabIndex={copy ? -1 : undefined}
                  aria-label={`${person.name}, ${person.country}. Select ${person.mode}`}
                  className={styles.card}
                  onClick={() => onPerson(person.mode.toLowerCase().replace(/\s+/g, '_'))}
                >
                  <PersonAvatar name={person.fullName} variant={person.variant} size="md" />
                  <span className={styles.name}>{person.name}</span>
                  <span className={styles.country} title={person.country}>{person.country}</span>
                </button>
              ))}
              {profiles.map((person) => (
                <Link
                  key={person.slug}
                  href={`/${person.slug}`}
                  tabIndex={copy ? -1 : undefined}
                  aria-label={`View ${person.display_name}'s profile`}
                  className={`${styles.card} ${styles.arrival}`}
                >
                  <PersonAvatar name={person.display_name} src={person.avatar} size="md" />
                  <span className={styles.name} title={person.display_name}>{person.display_name}</span>
                  <span className={styles.country} title={person.country}>{person.country}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
