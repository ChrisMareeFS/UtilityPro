import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import type { ExtractedBill } from "@/lib/bill-extract.functions";

const threadIdSchema = z.object({ threadId: z.string().uuid() });
const accountIdSchema = z.object({ accountId: z.string().uuid() });

export const listSubscriberAccounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("audit_accounts")
      .select("id,file_name,municipality,account_number,account_holder,analysis_summary,findings,extracted_data,created_at,updated_at")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  });

export const saveSubscriberAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ fileName: z.string().min(1), extracted: z.unknown() }).parse(input))
  .handler(async ({ data, context }) => {
    const extracted = data.extracted as ExtractedBill;
    const norm = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, "").toLowerCase() : "");
    const statementKey = (e: Record<string, unknown> | null | undefined) =>
      [e?.statementDate, e?.billingPeriodStart, e?.billingPeriodEnd, e?.totalAmount].map((v) => String(v ?? "")).join("|");
    const number = norm(extracted.accountNumber);
    if (number) {
      const { data: existing } = await context.supabase
        .from("audit_accounts")
        .select("id,account_number,municipality,extracted_data")
        .eq("user_id", context.userId)
        .eq("municipality", extracted.municipality ?? "");
      const match = (existing ?? []).find((row) =>
        norm(row.account_number) === number
        && statementKey(row.extracted_data as Record<string, unknown>) === statementKey(extracted as unknown as Record<string, unknown>));
      if (match) {
        const { error: updateError } = await context.supabase.from("audit_accounts").update({
          file_name: data.fileName,
          account_holder: extracted.fullName,
          analysis_summary: extracted.summary,
          findings: extracted.findings as Json,
          extracted_data: extracted as unknown as Json,
        }).eq("id", match.id);
        if (updateError) throw new Error(updateError.message);
        return { id: match.id };
      }
    }
    const { data: account, error } = await context.supabase
      .from("audit_accounts")
      .insert({
        user_id: context.userId,
        file_name: data.fileName,
        municipality: extracted.municipality,
        account_number: extracted.accountNumber,
        account_holder: extracted.fullName,
        analysis_summary: extracted.summary,
        findings: extracted.findings as Json,
        extracted_data: extracted as unknown as Json,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return account;
  });

export const getAccountDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => accountIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: seed, error: seedError } = await context.supabase
      .from("audit_accounts")
      .select("id,file_name,municipality,account_number,account_holder,analysis_summary,findings,extracted_data,created_at,updated_at")
      .eq("id", data.accountId)
      .eq("user_id", context.userId)
      .single();
    if (seedError || !seed) throw new Error("That saved account could not be found.");

    const { data: accountRows, error: accountError } = await context.supabase
      .from("audit_accounts")
      .select("id,file_name,municipality,account_number,account_holder,analysis_summary,findings,extracted_data,created_at,updated_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: true });
    if (accountError) throw new Error(accountError.message);
    const normalizedNumber = seed.account_number?.replace(/\s+/g, "").toLowerCase() ?? null;
    const statements = accountRows.filter((account) => {
      if (account.id === seed.id) return true;
      if (!normalizedNumber || !seed.municipality) return false;
      return account.municipality === seed.municipality
        && account.account_number?.replace(/\s+/g, "").toLowerCase() === normalizedNumber;
    });
    const accountIds = statements.map((account) => account.id);

    const { data: threadRows, error: threadError } = await context.supabase
      .from("chat_threads")
      .select("id,title,audit_account_id,created_at,updated_at")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false });
    if (threadError) throw new Error(threadError.message);
    if (threadRows.length === 0) return { account: seed, statements, activities: [] };

    const threadIds = threadRows.map((thread) => thread.id);
    const [{ data: links, error: linkError }, { data: messages, error: messageError }] = await Promise.all([
      context.supabase.from("chat_thread_accounts").select("thread_id,audit_account_id").eq("user_id", context.userId).in("thread_id", threadIds),
      context.supabase.from("chat_messages").select("thread_id,role,created_at").eq("user_id", context.userId).in("thread_id", threadIds),
    ]);
    if (linkError) throw new Error(linkError.message);
    if (messageError) throw new Error(messageError.message);
    const relevantThreadIds = new Set([
      ...threadRows.filter((thread) => thread.audit_account_id && accountIds.includes(thread.audit_account_id)).map((thread) => thread.id),
      ...links.filter((link) => accountIds.includes(link.audit_account_id)).map((link) => link.thread_id),
    ]);
    const activities = threadRows
      .filter((thread) => relevantThreadIds.has(thread.id))
      .map((thread) => {
        const threadMessages = messages.filter((message) => message.thread_id === thread.id);
        return {
          id: thread.id,
          title: thread.title,
          created_at: thread.created_at,
          updated_at: thread.updated_at,
          assistantMessageCount: threadMessages.filter((message) => message.role === "assistant").length,
        };
      });
    return { account: seed, statements, activities };
  });

export const listChatThreads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("chat_threads")
      .select("id,title,audit_account_id,created_at,updated_at,audit_accounts(file_name,municipality,account_number,account_holder)")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    const threadIds = data.map((thread) => thread.id);
    if (threadIds.length === 0) return [];
    const [{ data: messageRows, error: messageError }, { data: linkRows, error: linkError }] = await Promise.all([
      context.supabase
        .from("chat_messages")
        .select("thread_id,role,created_at")
        .eq("user_id", context.userId)
        .in("thread_id", threadIds),
      context.supabase
        .from("chat_thread_accounts")
        .select("thread_id,audit_account_id")
        .eq("user_id", context.userId)
        .in("thread_id", threadIds),
    ]);
    if (messageError) throw new Error(messageError.message);
    if (linkError) throw new Error(linkError.message);

    return data.map((thread) => {
      const threadMessages = messageRows.filter((message) => message.thread_id === thread.id);
      const linkedAccountIds = linkRows
        .filter((link) => link.thread_id === thread.id)
        .map((link) => link.audit_account_id);
      const accountIds = Array.from(new Set([
        ...(thread.audit_account_id ? [thread.audit_account_id] : []),
        ...linkedAccountIds,
      ]));
      const latestMessageAt = threadMessages.reduce<string | null>((latest, message) => (
        !latest || message.created_at > latest ? message.created_at : latest
      ), null);
      return {
        ...thread,
        accountIds,
        messageCount: threadMessages.length,
        assistantMessageCount: threadMessages.filter((message) => message.role === "assistant").length,
        latestMessageAt,
      };
    });
  });

export const createChatThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ accountId: z.string().uuid().nullable() }).parse(input))
  .handler(async ({ data, context }) => {
    let title = "New account question";
    if (data.accountId) {
      const { data: account, error: accountError } = await context.supabase
        .from("audit_accounts")
        .select("file_name,account_number,account_holder")
        .eq("id", data.accountId)
        .eq("user_id", context.userId)
        .single();
      if (accountError || !account) throw new Error("That account could not be found.");
      title = account.account_holder
        ? account.account_number
          ? `${account.account_holder} — Account ${account.account_number}`
          : account.account_holder
        : account.account_number
          ? `Account ${account.account_number}`
          : account.file_name;
    }
    const { data: thread, error } = await context.supabase
      .from("chat_threads")
      .insert({ user_id: context.userId, audit_account_id: data.accountId, title })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return thread;
  });

export const getChatThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => threadIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: thread, error } = await context.supabase
      .from("chat_threads")
      .select("id,title,audit_account_id,audit_accounts(file_name,municipality,account_number,account_holder,analysis_summary,findings,extracted_data)")
      .eq("id", data.threadId)
      .eq("user_id", context.userId)
      .single();
    if (error || !thread) throw new Error("Conversation not found.");
    const { data: rows, error: messageError } = await context.supabase
      .from("chat_messages")
      .select("id,role,parts,created_at")
      .eq("thread_id", data.threadId)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: true });
    if (messageError) throw new Error(messageError.message);
    const messages = rows.filter((row, i) => {
      const prev = rows[i - 1];
      return !(prev && prev.role === row.role && JSON.stringify(prev.parts) === JSON.stringify(row.parts));
    }).map((row) => ({
      id: row.id,
      role: row.role as "user" | "assistant",
      parts: row.parts,
    }));
    return { thread, messages };
  });

const untyped = (client: unknown) => client as import("@supabase/supabase-js").SupabaseClient;

export const listThreadAccounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => threadIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    type AccountSummary = { id: string; file_name: string | null; municipality: string | null; account_number: string | null; account_holder: string | null; analysis_summary: string | null };
    const unwrap = (value: unknown): AccountSummary | null => {
      const first = Array.isArray(value) ? value[0] : value;
      return (first ?? null) as AccountSummary | null;
    };
    const db = untyped(context.supabase);
    const { data: rows, error } = await db
      .from("chat_thread_accounts")
      .select("audit_account_id,audit_accounts(id,file_name,municipality,account_number,account_holder,analysis_summary)")
      .eq("thread_id", data.threadId)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    const linked = ((rows ?? []) as Array<{ audit_accounts: unknown }>)
      .map((row) => unwrap(row.audit_accounts))
      .filter((account): account is AccountSummary => account !== null);
    // Include the thread's original primary account for older conversations.
    const { data: thread } = await db
      .from("chat_threads")
      .select("audit_account_id,audit_accounts(id,file_name,municipality,account_number,account_holder,analysis_summary)")
      .eq("id", data.threadId)
      .eq("user_id", context.userId)
      .single();
    const primary = unwrap((thread as { audit_accounts?: unknown } | null)?.audit_accounts);
    const accounts: AccountSummary[] = [...linked];
    if (primary && !accounts.some((a) => a.id === primary.id)) accounts.unshift(primary);
    return accounts;
  });

export const attachAccountToThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ threadId: z.string().uuid(), accountId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const db = untyped(context.supabase);
    const { data: account, error: accountError } = await db
      .from("audit_accounts")
      .select("id")
      .eq("id", data.accountId)
      .eq("user_id", context.userId)
      .single();
    if (accountError || !account) throw new Error("That account could not be found.");
    const { error } = await db.from("chat_thread_accounts").upsert(
      { thread_id: data.threadId, audit_account_id: data.accountId, user_id: context.userId },
      { onConflict: "thread_id,audit_account_id" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const removeThreadAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ threadId: z.string().uuid(), accountId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const db = untyped(context.supabase);
    const { error } = await db
      .from("chat_thread_accounts")
      .delete()
      .eq("thread_id", data.threadId)
      .eq("audit_account_id", data.accountId)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteChatThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => threadIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const db = untyped(context.supabase);
    const { error: messageError } = await db
      .from("chat_messages")
      .delete()
      .eq("thread_id", data.threadId)
      .eq("user_id", context.userId);
    if (messageError) throw new Error(messageError.message);
    const { error: linkError } = await db
      .from("chat_thread_accounts")
      .delete()
      .eq("thread_id", data.threadId)
      .eq("user_id", context.userId);
    if (linkError) throw new Error(linkError.message);
    const { error } = await db
      .from("chat_threads")
      .delete()
      .eq("id", data.threadId)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const saveSubscriberProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ email: z.string().email(), municipality: z.string().nullable() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("subscriber_profiles").upsert({
      user_id: context.userId,
      email: data.email,
      municipality: data.municipality,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });