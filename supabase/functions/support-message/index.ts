import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

async function formatWithAI(message: string, context: Record<string, string>, apiKey: string): Promise<string | null> {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://linguatranslate.ai",
        "X-Title": "Lingua Translate AI Support",
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: `You are a support message formatter. Given a user message and context, produce a clean, professional summary. Output format:
Subject: [short subject line]
Priority: [low/medium/high]
Summary: [1-2 sentence summary]
Full Message: [cleaned up original message]`,
          },
          {
            role: "user",
            content: `Context: User ID: ${context.user_id}, Region: ${context.region}, Type: ${context.message_type}, Account: ${context.user_type}\n\nMessage: "${message}"`,
          },
        ],
        temperature: 0.3,
        max_tokens: 300,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.choices?.[0]?.message?.content || null;
  } catch {
    return null;
  }
}

async function notifyTelegram(text: string, botToken: string, adminChatId: string): Promise<void> {
  if (!botToken || !adminChatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: adminChatId,
        text: text.substring(0, 4096),
        parse_mode: "Markdown",
      }),
    });
  } catch {}
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { user_id, user_type, username, email, region, message_type, message } = body;

    if (!message || !user_id) {
      return new Response(
        JSON.stringify({ error: "Message and user_id are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openRouterKey = Deno.env.get("OPENROUTER_API_KEY") || "";
    const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
    const adminChatId = Deno.env.get("TELEGRAM_ADMIN_CHAT_ID") || "";

    const context = { user_id, region: region || "GLOBAL", message_type: message_type || "other", user_type: user_type || "guest" };

    // Format message with AI
    const formatted = openRouterKey
      ? await formatWithAI(message, context, openRouterKey)
      : null;

    // Store in database
    const insertRes = await fetch(`${supabaseUrl}/rest/v1/support_messages`, {
      method: "POST",
      headers: {
        apikey: supabaseServiceKey,
        Authorization: `Bearer ${supabaseServiceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        user_identifier: user_id,
        user_type: user_type || "guest",
        username: username || null,
        email: email || null,
        region: region || "GLOBAL",
        message_type: message_type || "other",
        raw_message: message,
        formatted_message: formatted || message,
        status: "open",
      }),
    });

    if (!insertRes.ok) {
      const errText = await insertRes.text();
      return new Response(
        JSON.stringify({ error: `Failed to save message: ${errText}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Notify creator via Telegram
    if (botToken && adminChatId) {
      const alertText = [
        `*New Support Request*`,
        ``,
        `User: ${username || user_id}`,
        `Type: ${message_type || "other"}`,
        `Region: ${region || "GLOBAL"}`,
        `Account: ${user_type || "guest"}`,
        ``,
        `Message: ${message.substring(0, 500)}`,
        formatted ? `\n---\n${formatted.substring(0, 500)}` : "",
      ].join("\n");
      await notifyTelegram(alertText, botToken, adminChatId);
    }

    return new Response(
      JSON.stringify({ ok: true, message: "Support request received" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
