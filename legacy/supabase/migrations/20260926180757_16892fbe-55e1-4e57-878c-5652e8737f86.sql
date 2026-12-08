CREATE TABLE public.trial_usage (
  ip_hash text NOT NULL,
  kind text NOT NULL,
  count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (ip_hash, kind)
);
GRANT ALL ON public.trial_usage TO service_role;
ALTER TABLE public.trial_usage ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.trial_consume(_ip_hash text, _kind text, _limit integer)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE new_count integer;
BEGIN
  INSERT INTO public.trial_usage(ip_hash, kind, count) VALUES (_ip_hash, _kind, 1)
  ON CONFLICT (ip_hash, kind) DO UPDATE SET count = trial_usage.count + 1, updated_at = now()
    WHERE trial_usage.count < _limit
  RETURNING count INTO new_count;
  RETURN COALESCE(new_count, -1);
END; $$;

CREATE OR REPLACE FUNCTION public.trial_refund(_ip_hash text, _kind text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.trial_usage SET count = GREATEST(count - 1, 0), updated_at = now() WHERE ip_hash = _ip_hash AND kind = _kind;
$$;

CREATE OR REPLACE FUNCTION public.trial_status(_ip_hash text)
RETURNS TABLE(kind text, count integer) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT kind, count FROM public.trial_usage WHERE ip_hash = _ip_hash;
$$;

REVOKE ALL ON FUNCTION public.trial_consume(text, text, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trial_refund(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trial_status(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.trial_consume(text, text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.trial_refund(text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.trial_status(text) TO service_role;