import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { text, tool, language, style, targetLang } = await req.json();
    const apiKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "API key not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    let systemPrompt = "";
    let userPrompt = "";

    switch (tool) {
      case "writing_assistant":
        systemPrompt = "You are an expert writing assistant. Help improve the user's writing with suggestions for clarity, style, grammar, and vocabulary. Provide specific, actionable feedback.";
        userPrompt = `Please help improve this writing:\n\n${text}\n\nProvide: 1) An improved version, 2) Specific suggestions, 3) Grammar corrections.`;
        break;
      case "sentence_generator":
        systemPrompt = "You are a language learning assistant. Generate example sentences using vocabulary words in context.";
        userPrompt = `Generate 3 example sentences using the word/phrase: "${text}"\nProvide each sentence with its meaning.`;
        break;
      case "paraphraser":
        systemPrompt = "You are a paraphrasing expert. Rewrite the given text while preserving its meaning. Offer multiple variations if possible.";
        userPrompt = `Paraphrase this text in a ${style || 'standard'} style:\n\n${text}\n\nProvide 2-3 different paraphrased versions.`;
        break;
      case "grammar_checker":
        systemPrompt = "You are a grammar expert. Check the text for errors and provide corrections with explanations.";
        userPrompt = `Check this text for grammar errors:\n\n${text}\n\nProvide: 1) Corrected text, 2) List of errors with explanations, 3) Overall score out of 100.`;
        break;
      case "translator":
        systemPrompt = "You are a professional translator. Translate accurately while preserving meaning and tone.";
        userPrompt = `Translate this text from ${language || 'en'} to ${targetLang || 'es'}:\n\n${text}\n\nProvide the translation and any cultural notes.`;
        break;
      case "word_generator":
        systemPrompt = "You are a vocabulary expert. Generate vocabulary words with definitions, examples, and difficulty levels.";
        userPrompt = `Generate ${text || '5'} vocabulary words for the category: ${style || 'daily'}.\n\nReturn ONLY a JSON array in this format:\n[\n  {\n    "word": "word",\n    "pronunciation": "/pronunciation/",\n    "part_of_speech": "noun",\n    "definition": "definition",\n    "example": "example sentence",\n    "synonyms": ["syn1", "syn2"],\n    "difficulty": "easy|medium|hard"\n  }\n]`;
        break;
      default:
        systemPrompt = "You are a helpful AI assistant.";
        userPrompt = text;
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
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
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return new Response(JSON.stringify({ error: errorText }), { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await response.json();
    return new Response(JSON.stringify(data), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
