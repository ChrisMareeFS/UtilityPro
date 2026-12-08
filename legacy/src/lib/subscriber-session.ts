import { supabase } from "@/integrations/supabase/client";

/**
 * Subscribers sign in with a one-time code emailed to them (see SubscriptionPrompt).
 * This only reports whether a verified session already exists — it never creates one.
 */
export const ensureSubscriberSession = async (): Promise<boolean> => {
  const { data } = await supabase.auth.getSession();
  return Boolean(data.session);
};
