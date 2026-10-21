/**
 * Proposal room (Jaa Bebulu) configuration.
 *
 * SECRET_VIDEO_PASSWORD — the password that must be entered before the
 * secret video (a playlist item titled "[SECRET] ...") will play.
 * Change it here; it is case-insensitive.
 */
export const SECRET_VIDEO_PASSWORD = 'YES';

/** The room code that hosts the proposal experience. */
export const PROPOSAL_ROOM_CODE = 'JAABEBULU';

const SECRET_PREFIX = '[SECRET]';

/** True when a playlist title marks its video as secret-locked. */
export const isSecretVideo = (title: string): boolean =>
  title.trim().toUpperCase().startsWith(SECRET_PREFIX);

/** The player-facing label for a secret video (real title is hidden). */
export const secretVideoLabel = 'Secret video — locked';

/** Strip the [SECRET] marker from a title. */
export const stripSecretMarker = (title: string): string =>
  title.replace(/^\s*\[SECRET\]\s*/i, '').trim();
