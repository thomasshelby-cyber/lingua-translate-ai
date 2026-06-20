import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function generateCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

async function callAI(
  messages: { role: string; content: string }[],
  apiKey: string,
  maxTokens = 1000,
): Promise<string | null> {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://linguatranslate.ai",
        "X-Title": "Lingua Translate AI Telegram",
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages,
        temperature: 0.6,
        max_tokens: maxTokens,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.choices?.[0]?.message?.content || null;
  } catch {
    return null;
  }
}

async function sendTg(chatId: string, text: string, botToken: string) {
  const safeText = text.substring(0, 4096);
  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: safeText, parse_mode: "Markdown" }),
  });
}

// Extract the most meaningful keyword from a sentence
function extractKeyword(input: string): string {
  const stopWords = new Set([
    "i","me","my","we","you","he","she","it","they","what","which","who","is","am","are","was",
    "were","be","been","being","have","has","had","do","does","did","will","would","could",
    "should","may","might","shall","to","of","in","for","on","with","at","by","from","up",
    "about","into","through","during","a","an","the","and","but","or","nor","so","yet",
    "want","learn","know","understand","find","get","give","make","see","look","tell",
    "think","feel","seem","become","show","need","try","ask","come","go","use","meaning",
    "definition","define","means","explain","describe","example","sentence","word","please",
  ]);
  const words = input
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));
  return words.sort((a, b) => b.length - a.length)[0] || input.trim().split(/\s+/)[0];
}

// ─── Intent detection ────────────────────────────────────────────────────────

type Intent = "word_search" | "translation" | "grammar_fix" | "ai_question";

function detectIntent(text: string): { intent: Intent; payload: string } {
  const t = text.trim();
  const lower = t.toLowerCase();

  // Translation markers
  if (
    /^translate[:\s]/i.test(t) ||
    /^翻译|traducir|traduire|übersetzen/i.test(t) ||
    /\btranslate\s+(this|it|to|from)\b/i.test(lower)
  ) {
    const payload = t.replace(/^translate[:\s]*/i, "").trim();
    return { intent: "translation", payload: payload || t };
  }

  // Grammar fix: sentence with obvious grammar issues or explicit request
  const words = t.split(/\s+/);
  const hasGrammarRequest = /\b(correct|fix|grammar|grammatical|proofread|check)\b/i.test(lower);
  const looksLikeBrokenSentence =
    words.length >= 4 &&
    !/^[/]/.test(t) && // not a command
    (
      // Missing articles, wrong tense patterns
      /\b(i\s+am\s+go|i\s+go\s+to\s+\w+\s+yesterday|he\s+don't|she\s+don't|they\s+is|we\s+was|i\s+has)\b/i.test(lower) ||
      hasGrammarRequest
    );

  if (looksLikeBrokenSentence) {
    return { intent: "grammar_fix", payload: t };
  }

  // Single word or partial word → dictionary lookup
  if (words.length <= 3) {
    return { intent: "word_search", payload: t };
  }

  // Sentence that looks like a vocabulary question
  if (/\b(what\s+(is|does|means?)|meaning\s+of|define|definition\s+of|explain)\b/i.test(lower)) {
    const keyword = extractKeyword(t);
    return { intent: "word_search", payload: keyword };
  }

  // Default: general AI question
  return { intent: "ai_question", payload: t };
}

// ─── Handlers ────────────────────────────────────────────────────────────────

async function handleDictionaryLookup(
  word: string,
  chatId: string,
  botToken: string,
  sbUrl: string,
  sbHeaders: Record<string, string>,
  openRouterKey: string,
  originalInput: string,
) {
  const term = encodeURIComponent(word.toLowerCase().trim());
  const dbRes = await fetch(`${sbUrl}/rest/v1/words?word=ilike.*${term}*&limit=3`, { headers: sbHeaders });
  const dbWords = await dbRes.json();

  if (Array.isArray(dbWords) && dbWords.length > 0) {
    const w = dbWords[0];
    const lines = [
      `📖 *${w.word}*${w.pronunciation ? ` \`${w.pronunciation}\`` : ""}`,
      `_${w.part_of_speech || "word"}_ | ${w.difficulty || "medium"}`,
      "",
      w.definition,
      "",
    ];
    if (w.example_sentences?.length) lines.push(`*Example:* _${w.example_sentences[0]}_`, "");
    if (w.synonyms?.length) lines.push(`*Synonyms:* ${w.synonyms.slice(0, 5).join(", ")}`);
    if (w.antonyms?.length) lines.push(`*Antonyms:* ${w.antonyms.slice(0, 3).join(", ")}`);
    if (dbWords.length > 1) {
      lines.push("", `*Related:* ${dbWords.slice(1).map((x: { word: string }) => x.word).join(", ")}`);
    }
    await sendTg(chatId, lines.join("\n"), botToken);
    return;
  }

  // Free Dictionary API
  try {
    const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    if (dictRes.ok) {
      const entries = await dictRes.json();
      if (Array.isArray(entries) && entries.length > 0) {
        const e = entries[0];
        const meanings = e.meanings || [];
        const m = meanings[0] || {};
        const def = m.definitions?.[0];
        const syns = meanings.flatMap((x: { synonyms?: string[] }) => x.synonyms || []).slice(0, 5);
        const exs = meanings
          .flatMap((x: { definitions?: { example?: string }[] }) => x.definitions || [])
          .map((d: { example?: string }) => d.example)
          .filter(Boolean);

        const lines = [
          `📖 *${e.word}*${e.phonetics?.find((p: { text?: string }) => p.text)?.text ? ` \`${e.phonetics.find((p: { text?: string }) => p.text).text}\`` : ""}`,
          `_${m.partOfSpeech || "word"}_`,
          "",
          def?.definition || "",
        ];
        if (exs[0]) lines.push("", `*Example:* _${exs[0]}_`);
        if (syns.length) lines.push("", `*Synonyms:* ${syns.join(", ")}`);
        lines.push("", `_(via Dictionary API)_`);
        await sendTg(chatId, lines.join("\n"), botToken);
        return;
      }
    }
  } catch { /* fall through to AI */ }

  // AI fallback
  const aiReply = await callAI(
    [
      {
        role: "system",
        content:
          "You are a concise dictionary for Lingua Translate AI. You support all languages including Turkmen (Türkmençe). Given a word: 1) Detect its language. 2) If it's Turkmen, provide the English meaning and explanation. 3) If it's English, provide definition AND Turkmen translation. Always respond with: word, detected language, part of speech, clear definition, 2 example sentences, synonyms, and Turkmen translation if applicable. Use Markdown.",
      },
      { role: "user", content: `Define: "${word}"` },
    ],
    openRouterKey,
  );

  if (aiReply) {
    await sendTg(chatId, `🤖 *AI Explanation for "${word}"*\n\n${aiReply}`, botToken);
  } else {
    await sendTg(
      chatId,
      `Sorry, I couldn't find *"${word}"*. Try checking the spelling or ask me something else!`,
      botToken,
    );
  }
}

async function handleGrammarFix(text: string, chatId: string, botToken: string, openRouterKey: string) {
  const aiReply = await callAI(
    [
      {
        role: "system",
        content: `You are a friendly grammar assistant. Given an input sentence:
1. Show the corrected sentence in bold
2. List what was wrong (max 3 bullet points)
3. Give one improved example of the same idea
Use Markdown. Be concise.`,
      },
      { role: "user", content: `Fix this: "${text}"` },
    ],
    openRouterKey,
  );
  await sendTg(
    chatId,
    aiReply
      ? `✏️ *Grammar Check*\n\n${aiReply}`
      : "Sorry, I couldn't check the grammar right now. Please try again!",
    botToken,
  );
}

async function handleTranslation(text: string, chatId: string, botToken: string, openRouterKey: string) {
  const aiReply = await callAI(
    [
      {
        role: "system",
        content:
          "You are a translator for Lingua Translate AI. Detect the source language and translate accordingly. Rules: 1) If input is Turkmen (Türkmençe), translate to English. 2) If input is English, translate to Turkmen (Türkmençe). 3) For any other language, translate to English AND provide Turkmen translation. Always show: original text, translation(s), detected language, and a short note. Use Markdown formatting. Turkmen uses Latin script with special characters: ä, ö, ü, ň, ž, ş, ý.",
      },
      { role: "user", content: `Translate: "${text}"` },
    ],
    openRouterKey,
  );
  await sendTg(
    chatId,
    aiReply
      ? `🌐 *Translation*\n\n${aiReply}`
      : "Sorry, translation failed. Please try again!",
    botToken,
  );
}

async function handleAIQuestion(text: string, chatId: string, botToken: string, openRouterKey: string) {
  const aiReply = await callAI(
    [
      {
        role: "system",
        content:
          "You are Lingua Translate AI, a friendly language translation and learning assistant. Help with vocabulary, grammar, writing tips, and translations. Be encouraging and concise. Use Markdown for formatting.",
      },
      { role: "user", content: text },
    ],
    openRouterKey,
  );
  await sendTg(
    chatId,
    aiReply || "I'm sorry, I couldn't process that. Please try again!",
    botToken,
  );
}

// ─── Main handler ─────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const openRouterKey = Deno.env.get("OPENROUTER_API_KEY") || "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!botToken || !supabaseUrl || !supabaseServiceKey) {
    return new Response(JSON.stringify({ error: "Missing configuration" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const sbHeaders = {
    apikey: supabaseServiceKey,
    Authorization: `Bearer ${supabaseServiceKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  const sbFetch = async (table: string, method: string, body?: unknown, query = "") => {
    const url = `${supabaseUrl}/rest/v1/${table}${query}`;
    const res = await fetch(url, {
      method,
      headers: sbHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });
    return res;
  };

  try {
    const body = await req.json();

    // ── Telegram webhook update ──────────────────────────────────────────────
    if (body.message) {
      const msg = body.message;
      const chatId = String(msg.chat.id);
      const text = (msg.text || "").trim();
      const username = msg.chat.username || "";

      // Ensure telegram_user record exists
      const tuRes = await sbFetch("telegram_users", "GET", undefined, `?telegram_chat_id=eq.${chatId}&select=*`);
      const tuData = await tuRes.json();
      let telegramUser = tuData?.[0];

      if (!telegramUser) {
        const code = generateCode();
        const created = await sbFetch("telegram_users", "POST", {
          telegram_chat_id: chatId,
          telegram_username: username,
          connection_code: code,
          is_connected: false,
          sync_enabled: true,
        }, "?select=*");
        const createdData = await created.json();
        telegramUser = createdData?.[0];
      }

      // Store incoming message
      await sbFetch("telegram_messages", "POST", {
        telegram_chat_id: chatId,
        message_text: text.substring(0, 2000),
        direction: "incoming",
      });

      if (!text) {
        await sendTg(chatId, "Please send a text message. Type /help for available commands.", botToken);
        return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      // ── Commands ────────────────────────────────────────────────────────────
      if (text.startsWith("/")) {
        const command = text.split(" ")[0].toLowerCase();
        const args = text.substring(command.length).trim();

        switch (command) {
          case "/start": {
            await sendTg(
              chatId,
              `Welcome to *Lingua Translate AI*! 🤖\n\nI'm your AI-powered language &amp; translation assistant.\n\n` +
              `📖 */dictionary* <word> — Look up any word\n` +
              `🧠 */quiz* [easy|medium|hard] — Vocabulary quiz\n` +
              `🌟 */wordoftheday* — Today's featured word\n` +
              `💬 */translate* <text> — Translate text\n` +
              `📋 */history* — Recent conversations\n` +
              `🔗 */link* <code> — Link your website account\n` +
              `❓ */help* — Show this help\n\n` +
              `You can also just send me any word, sentence, or grammar question!`,
              botToken,
            );
            break;
          }

          case "/help": {
            await sendTg(
              chatId,
              `*Lingua Translate AI Commands*\n\n` +
              `📖 */dictionary <word>* — Definitions, synonyms, examples\n` +
              `🧠 */quiz [difficulty]* — Multiple choice vocabulary quiz\n` +
              `🌟 */wordoftheday* — Daily featured word\n` +
              `💬 */translate <text>* — Translate to/from English\n` +
              `📋 */history* — Your last 10 messages\n` +
              `🔗 */link <code>* — Connect to your website account\n\n` +
              `*Natural language also works!*\n` +
              `• Single word → dictionary lookup\n` +
              `• "translate: Bonjour" → translation\n` +
              `• Sentences with grammar errors → grammar fix\n` +
              `• Any other message → AI answer`,
              botToken,
            );
            break;
          }

          case "/dictionary": {
            if (!args) {
              await sendTg(chatId, "Please provide a word. Example: `/dictionary serendipity`", botToken);
              break;
            }
            const lookupWord = args.split(/\s+/).length > 3 ? extractKeyword(args) : args;
            await handleDictionaryLookup(lookupWord, chatId, botToken, supabaseUrl, sbHeaders, openRouterKey, args);
            break;
          }

          case "/quiz": {
            const difficulty = args || "medium";
            const aiReply = await callAI(
              [
                {
                  role: "system",
                  content:
                    "Generate a vocabulary quiz with 3 multiple choice questions. Format clearly: show the question, then options A/B/C/D, then the answer and a brief explanation.",
                },
                { role: "user", content: `Generate a ${difficulty} difficulty vocabulary quiz` },
              ],
              openRouterKey,
              1200,
            );
            await sendTg(chatId, aiReply || "Sorry, I couldn't generate a quiz right now.", botToken);
            break;
          }

          case "/wordoftheday": {
            const wotdRes = await sbFetch(
              "word_of_the_day",
              "GET",
              undefined,
              `?date=eq.${new Date().toISOString().split("T")[0]}&select=*,words(*)`,
            );
            const wotd = await wotdRes.json();
            if (Array.isArray(wotd) && wotd.length > 0 && wotd[0].words) {
              const w = wotd[0].words;
              await sendTg(
                chatId,
                `🌟 *Word of the Day*\n\n*${w.word}*${w.pronunciation ? ` \`${w.pronunciation}\`` : ""}\n_${w.part_of_speech || "word"}_\n\n${w.definition}\n\n*Example:* _${w.example_sentences?.[0] || "No example available."}_`,
                botToken,
              );
            } else {
              await sendTg(chatId, "No word of the day is set yet. Check back soon!", botToken);
            }
            break;
          }

          case "/translate": {
            if (!args) {
              await sendTg(chatId, "Please provide text. Example: `/translate Hello, how are you?`", botToken);
              break;
            }
            await handleTranslation(args, chatId, botToken, openRouterKey);
            break;
          }

          case "/history": {
            const histRes = await sbFetch(
              "telegram_messages",
              "GET",
              undefined,
              `?telegram_chat_id=eq.${chatId}&order=created_at.desc&limit=10`,
            );
            const history = await histRes.json();
            if (Array.isArray(history) && history.length > 0) {
              let reply = "*Your Recent Conversations*\n\n";
              history.reverse().forEach((h: Record<string, unknown>) => {
                const dir = h.direction === "incoming" ? "👤" : "🤖";
                reply += `${dir} ${String(h.message_text).substring(0, 80)}\n\n`;
              });
              await sendTg(chatId, reply, botToken);
            } else {
              await sendTg(chatId, "No conversation history yet. Start chatting!", botToken);
            }
            break;
          }

          case "/link": {
            if (!args) {
              await sendTg(
                chatId,
                `Your connection code is: *${telegramUser?.connection_code || "N/A"}*\n\nGo to the website → Telegram page → Connect Account, then enter this code.\nOr send \`/link <code>\` here with the code shown on the website.`,
                botToken,
              );
              break;
            }
            const linkRes = await sbFetch(
              "telegram_users",
              "GET",
              undefined,
              `?connection_code=eq.${args.toUpperCase()}&select=*`,
            );
            const linkedData = await linkRes.json();
            if (Array.isArray(linkedData) && linkedData.length > 0) {
              await sbFetch(
                "telegram_users",
                "PATCH",
                { is_connected: true, telegram_chat_id: chatId, telegram_username: username },
                `?id=eq.${linkedData[0].id}`,
              );
              await sendTg(chatId, "✅ Account linked successfully! Your Telegram and website accounts are now connected.", botToken);
            } else {
              await sendTg(chatId, "Invalid code. Please check the code and try again.", botToken);
            }
            break;
          }

          default: {
            await sendTg(chatId, "Unknown command. Type /help for available commands.", botToken);
          }
        }
      } else {
        // ── Natural language routing ─────────────────────────────────────────
        const { intent, payload } = detectIntent(text);

        switch (intent) {
          case "word_search":
            await handleDictionaryLookup(payload, chatId, botToken, supabaseUrl, sbHeaders, openRouterKey, text);
            break;
          case "translation":
            await handleTranslation(payload, chatId, botToken, openRouterKey);
            break;
          case "grammar_fix":
            await handleGrammarFix(payload, chatId, botToken, openRouterKey);
            break;
          case "ai_question":
            await handleAIQuestion(payload, chatId, botToken, openRouterKey);
            break;
        }
      }

      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── Validate existing bot token (never creates a new bot) ───────────────
    if (body.action === "validate") {
      if (!botToken) {
        return new Response(
          JSON.stringify({
            ok: false,
            error: "TELEGRAM_BOT_TOKEN is not set. Add your existing bot token to the edge function secrets.",
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      try {
        const getMeRes = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
        const getMeData = await getMeRes.json();
        if (!getMeData.ok) {
          return new Response(
            JSON.stringify({
              ok: false,
              error: `Telegram rejected the token: ${getMeData.description || "invalid token"}. Make sure TELEGRAM_BOT_TOKEN contains your original bot token from BotFather.`,
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
        const bot = getMeData.result;
        return new Response(
          JSON.stringify({
            ok: true,
            bot: {
              username: bot.username,
              first_name: bot.first_name,
              can_join_groups: bot.can_join_groups,
              supports_inline_queries: bot.supports_inline_queries,
            },
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      } catch (err) {
        return new Response(
          JSON.stringify({ ok: false, error: `Failed to reach Telegram: ${(err as Error).message}` }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    // ── Website action requests ──────────────────────────────────────────────
    if (body.action === "generate_code") {
      const { user_id } = body;
      const code = generateCode();
      await sbFetch("telegram_users", "POST", { user_id, connection_code: code, is_connected: false });
      return new Response(JSON.stringify({ code }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (body.action === "status") {
      const { user_id } = body;
      const res = await sbFetch("telegram_users", "GET", undefined, `?user_id=eq.${user_id}&select=*`);
      const users = await res.json();
      return new Response(
        JSON.stringify({ connected: Array.isArray(users) && users.length > 0 && users[0].is_connected }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (body.action === "get_messages") {
      const { user_id } = body;
      const tuRes = await sbFetch("telegram_users", "GET", undefined, `?user_id=eq.${user_id}&select=telegram_chat_id`);
      const tu = await tuRes.json();
      if (Array.isArray(tu) && tu.length > 0) {
        const msgRes = await sbFetch(
          "telegram_messages",
          "GET",
          undefined,
          `?telegram_chat_id=eq.${tu[0].telegram_chat_id}&order=created_at.desc&limit=50`,
        );
        const msgs = await msgRes.json();
        return new Response(JSON.stringify({ messages: msgs || [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify({ messages: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
