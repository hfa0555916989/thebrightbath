/**
 * The scheduled jobs. Laravel's scheduler (routes/console.php) ran them in-process; on
 * Vercel each is an HTTP route called by Vercel Cron (vercel.json), protected by CRON_SECRET.
 * A test keeps this list, vercel.json and the route files in step.
 */
export interface CronJob {
  /** the Laravel command it replaces, if any */
  laravel: string | null;
  path: string;
  schedule: string;
}

export const CRON_JOBS: readonly CronJob[] = [
  { laravel: "payments:reconcile", path: "/api/cron/payments-reconcile", schedule: "*/10 * * * *" },
  { laravel: "sessions:send-reminders", path: "/api/cron/session-reminders", schedule: "*/5 * * * *" },
  // New on Vercel: the old queue worker (retries failed emails)…
  { laravel: null, path: "/api/cron/emails-flush", schedule: "*/5 * * * *" },
  // …and housekeeping Laravel did through its cache/session drivers
  { laravel: null, path: "/api/cron/maintenance", schedule: "30 3 * * *" },
];
