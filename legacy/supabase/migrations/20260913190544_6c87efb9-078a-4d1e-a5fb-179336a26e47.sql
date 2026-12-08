CREATE TABLE public.subscriber_profiles (
  user_id uuid PRIMARY KEY,
  email text NOT NULL,
  municipality text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscriber_profiles TO authenticated;
GRANT ALL ON public.subscriber_profiles TO service_role;
ALTER TABLE public.subscriber_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Subscribers can view own profile" ON public.subscriber_profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Subscribers can create own profile" ON public.subscriber_profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Subscribers can update own profile" ON public.subscriber_profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Subscribers can delete own profile" ON public.subscriber_profiles FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER set_subscriber_profiles_updated_at BEFORE UPDATE ON public.subscriber_profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();