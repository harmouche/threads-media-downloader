interface Env {
  PROXY_HMAC_SECRET: string;
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_SITE_KEY?: string;
  /** Local/dev only. Set true to skip Turnstile and Origin enforcement for spike gate. */
  ALLOW_INSECURE_DEV?: string;
  APP_KV?: KVNamespace;
}
