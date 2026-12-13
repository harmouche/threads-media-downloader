export {
  THREADS_URL_RE,
  withThreadsScheme,
  stripTracking,
  normalizeThreadsUrl,
  classifyThreadsUrl,
  isShareThreadsUrl,
  isCanonicalThreadsUrl,
  isValidThreadsUrl,
  extractPostId,
  resolveShareRedirect,
} from '../../shared/url';
export type { ThreadsLinkKind } from '../../shared/url';
