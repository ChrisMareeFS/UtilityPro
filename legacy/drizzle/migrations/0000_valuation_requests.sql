CREATE TABLE public.valuation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  property_address text NOT NULL,
  municipality text,
  erf_number text,
  property_type text,
  current_municipal_value numeric,
  owner_estimated_value numeric,
  preferred_contact text,
  details text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.valuation_requests TO anon, authenticated;
GRANT ALL ON public.valuation_requests TO service_role;
ALTER TABLE public.valuation_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit a valuation request" ON public.valuation_requests
  FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(full_name) BETWEEN 1 AND 120 AND char_length(email) BETWEEN 3 AND 255 AND char_length(phone) BETWEEN 6 AND 30 AND char_length(property_address) BETWEEN 5 AND 300 AND coalesce(char_length(details),0) <= 2000 AND status = 'new');