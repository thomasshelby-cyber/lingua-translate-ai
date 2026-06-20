import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

// ─── Input classification ────────────────────────────────────────────────────

function classifyInput(input: string): "word" | "phrase" | "sentence" {
  const words = input.trim().split(/\s+/);
  if (words.length === 1) return "word";
  if (words.length <= 4) return "phrase";
  return "sentence";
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
    "translate","translation","what","does","mean",
  ]);
  const words = input
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));
  return words.sort((a, b) => b.length - a.length)[0] || input.trim().split(/\s+/)[0];
}

// ─── Single-word lookup: Free Dictionary API ─────────────────────────────────

async function lookupFreeDictionary(word: string) {
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;

    const entry = data[0];
    const meanings = entry.meanings || [];
    const firstMeaning = meanings[0] || {};
    const firstDef = firstMeaning.definitions?.[0] || {};
    const synonyms = meanings.flatMap((m: { synonyms?: string[] }) => m.synonyms || []).slice(0, 6);
    const antonyms = meanings.flatMap((m: { antonyms?: string[] }) => m.antonyms || []).slice(0, 4);
    const examples = meanings
      .flatMap((m: { definitions?: { example?: string }[] }) => m.definitions || [])
      .map((d: { example?: string }) => d.example)
      .filter(Boolean)
      .slice(0, 3);

    return {
      word: entry.word,
      pronunciation: entry.phonetics?.find((p: { text?: string }) => p.text)?.text || "",
      part_of_speech: firstMeaning.partOfSpeech || "word",
      definition: firstDef.definition || "",
      example_sentences: examples.length > 0 ? examples : null,
      synonyms: synonyms.length > 0 ? synonyms : null,
      antonyms: antonyms.length > 0 ? antonyms : null,
      difficulty: "medium",
      source: "dictionary_api",
    };
  } catch {
    return null;
  }
}

// ─── Single-word AI fallback ─────────────────────────────────────────────────

async function lookupWordWithAI(word: string, apiKey: string) {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://linguatranslate.ai",
        "X-Title": "Lingua Translate AI Dictionary",
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: `You are a dictionary assistant. Respond ONLY with a JSON object (no markdown, no code fences) with these exact keys:
{
  "word": string,
  "pronunciation": string (IPA, empty string if unknown),
  "part_of_speech": string,
  "definition": string (clear, concise),
  "simple_explanation": string (explain it like I'm 12),
  "example_sentences": [string, string, string],
  "synonyms": [string, ...],
  "antonyms": [string, ...],
  "usage_tip": string
}`,
          },
          { role: "user", content: `Define the word: "${word}"` },
        ],
        temperature: 0.3,
        max_tokens: 600,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || "";
    const parsed = JSON.parse(content);
    return { ...parsed, source: "ai", difficulty: "medium" };
  } catch {
    return null;
  }
}

// ─── Phrase / sentence AI analysis ──────────────────────────────────────────

async function analyzeWithAI(input: string, apiKey: string) {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://linguatranslate.ai",
        "X-Title": "Lingua Translate AI",
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: `You are a language analysis assistant for Lingua Translate AI. You support all major languages including Turkmen (Türkmençe). When given a phrase or sentence, respond ONLY with a JSON object (no markdown, no code fences) with these exact keys:
{
  "input_type": "phrase" | "sentence",
  "detected_language": string (e.g. "English", "Turkmen", "French" — be accurate, especially for Turkmen which uses Latin script with special chars like ä, ö, ü, ň, ž, ş, ý),
  "translation": string (translate to English; if already English, provide Turkmen translation with label; if Turkmen input, provide English translation),
  "translation_note": string (e.g. "Translated from Turkmen to English" or "English → Türkmençe"),
  "corrected": string (grammatically corrected version, same as input if already correct),
  "correction_notes": string (what was corrected, empty string if nothing),
  "meaning": string (plain English explanation of what this phrase/sentence means),
  "simplified": string (rewrite in simpler English),
  "key_vocabulary": [{"word": string, "meaning": string}] (up to 5 interesting or difficult words),
  "usage_example": string (a natural example sentence using a similar structure)
}`,
          },
          { role: "user", content: `Analyze this: "${input}"` },
        ],
        temperature: 0.4,
        max_tokens: 800,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || "";
    const parsed = JSON.parse(content);
    return { ...parsed, original: input, source: "ai_sentence" };
  } catch {
    return null;
  }
}

// ─── Main handler ─────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const openRouterKey = Deno.env.get("OPENROUTER_API_KEY") || "";

  const sbHeaders = {
    apikey: supabaseServiceKey,
    Authorization: `Bearer ${supabaseServiceKey}`,
    "Content-Type": "application/json",
  };

  try {
    const { query } = await req.json();
    if (!query || typeof query !== "string") {
      return new Response(JSON.stringify({ error: "query required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rawQuery = query.trim();
    const inputType = classifyInput(rawQuery);

    // ── PHRASE or SENTENCE: AI analysis path ─────────────────────────────────
    if (inputType === "phrase" || inputType === "sentence") {
      // Also extract keyword and try dictionary, returning both if possible
      const keyword = extractKeyword(rawQuery);

      // Run AI sentence analysis and DB keyword lookup in parallel
      const [sentenceResult, dbRes] = await Promise.all([
        openRouterKey ? analyzeWithAI(rawQuery, openRouterKey) : Promise.resolve(null),
        fetch(`${supabaseUrl}/rest/v1/words?word=ilike.*${encodeURIComponent(keyword)}*&limit=3`, { headers: sbHeaders })
          .then((r) => r.json())
          .catch(() => []),
      ]);

      const dbWords = Array.isArray(dbRes) ? dbRes : [];

      // If AI sentence analysis succeeded, return it as primary result
      if (sentenceResult) {
        return new Response(
          JSON.stringify({
            results: [sentenceResult],
            source: "ai_sentence",
            searchTerm: rawQuery,
            keyword,
            // Include any dictionary hits for the extracted keyword as bonus
            dictionaryResults: dbWords.length > 0 ? dbWords : null,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      // AI failed — fall back to keyword dictionary lookup
      if (dbWords.length > 0) {
        return new Response(
          JSON.stringify({ results: dbWords, source: "database", searchTerm: keyword }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({ results: [], source: "none", searchTerm: keyword }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ── SINGLE WORD: dictionary lookup path ──────────────────────────────────
    const searchTerm = rawQuery;

    // 1. Local DB (partial ILIKE match)
    const dbRes = await fetch(
      `${supabaseUrl}/rest/v1/words?word=ilike.*${encodeURIComponent(searchTerm)}*&limit=5`,
      { headers: sbHeaders },
    );
    const dbWords = await dbRes.json();

    if (Array.isArray(dbWords) && dbWords.length > 0) {
      return new Response(
        JSON.stringify({ results: dbWords, source: "database", searchTerm }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // 2. Free Dictionary API
    const apiResult = await lookupFreeDictionary(searchTerm);
    if (apiResult) {
      return new Response(
        JSON.stringify({ results: [apiResult], source: "dictionary_api", searchTerm }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // 3. AI fallback
    if (openRouterKey) {
      const aiResult = await lookupWordWithAI(searchTerm, openRouterKey);
      if (aiResult) {
        return new Response(
          JSON.stringify({ results: [aiResult], source: "ai", searchTerm }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    return new Response(
      JSON.stringify({ results: [], source: "none", searchTerm }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
