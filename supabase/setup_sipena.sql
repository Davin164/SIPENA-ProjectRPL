-- ============================================================================
-- SiPENA Fasilkom Unsri — Post-Migration Supabase PostgreSQL Hardening Script
-- Run AFTER `npx prisma db push` (safe & idempotent to re-run).
--
-- Covers:
--   1. btree_gist extension + atomic anti-overlap EXCLUDE constraint on venue_slots
--   2. Time-range CHECK constraints (end_at > start_at)
--   3. Row Level Security (RLS) on ALL public tables per Supabase Security Checklist
--   4. Supabase Storage buckets (proposals-pdf, lpj-spj-pdf, event-posters)
-- ============================================================================

-- 1. Enable btree_gist in extensions schema for GiST range exclusion constraint
CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA extensions;

-- 2. Strict CHECK constraints for valid time windows
ALTER TABLE public.venue_slots
  DROP CONSTRAINT IF EXISTS venue_slots_valid_time_range;
ALTER TABLE public.venue_slots
  ADD CONSTRAINT venue_slots_valid_time_range
  CHECK (end_at > start_at);

ALTER TABLE public.event_submissions
  DROP CONSTRAINT IF EXISTS event_submissions_valid_time_range;
ALTER TABLE public.event_submissions
  ADD CONSTRAINT event_submissions_valid_time_range
  CHECK (end_at > start_at);

-- 3. Database-Level Anti-Bentrok Slot Constraint (Race-Condition Proof!)
-- Guarantees no two active bookings/blocks can ever overlap on the same venue.
ALTER TABLE public.venue_slots
  DROP CONSTRAINT IF EXISTS venue_slots_no_overlap;
ALTER TABLE public.venue_slots
  ADD CONSTRAINT venue_slots_no_overlap
  EXCLUDE USING gist (
    venue_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (is_active = true);

-- 4. Enable Row Level Security (RLS) on EVERY exposed table in public schema
ALTER TABLE public.academic_periods  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venues            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venue_slots       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings   ENABLE ROW LEVEL SECURITY;

-- 5. Safe, Explicit RLS Policies
-- All private CRUD & role-scoped queries run server-side through Next.js Route Handlers
-- using Prisma + verified Supabase Auth SSR sessions.
-- Direct PostgREST access is restricted to strictly safe public reads and own-row reads.

DROP POLICY IF EXISTS "public_read_published_events" ON public.event_submissions;
CREATE POLICY "public_read_published_events"
  ON public.event_submissions
  FOR SELECT
  TO anon, authenticated
  USING (publish_status = 'PUBLISHED');

DROP POLICY IF EXISTS "public_read_active_venues" ON public.venues;
CREATE POLICY "public_read_active_venues"
  ON public.venues
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "public_read_active_organizations" ON public.organizations;
CREATE POLICY "public_read_active_organizations"
  ON public.organizations
  FOR SELECT
  TO anon, authenticated
  USING (status = 'ACTIVE');

DROP POLICY IF EXISTS "public_read_digital_signatures" ON public.digital_signatures;
CREATE POLICY "public_read_digital_signatures"
  ON public.digital_signatures
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "users_read_own_profile" ON public.users;
CREATE POLICY "users_read_own_profile"
  ON public.users
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "notifications_read_own" ON public.notifications;
CREATE POLICY "notifications_read_own"
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own"
  ON public.notifications
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- 6. Storage Buckets (Private PDFs + Public Event Posters)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('proposals-pdf', 'proposals-pdf', false, 10485760, ARRAY['application/pdf']),
  ('lpj-spj-pdf', 'lpj-spj-pdf', false, 10485760, ARRAY['application/pdf']),
  ('event-posters', 'event-posters', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for published event posters
DROP POLICY IF EXISTS "public_read_event_posters" ON storage.objects;
CREATE POLICY "public_read_event_posters"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'event-posters');
