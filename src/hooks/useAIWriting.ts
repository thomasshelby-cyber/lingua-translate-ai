import { useState } from 'react';

export function useAIWriting() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const callAIWriting = async (text: string, tool: string, options?: { style?: string; language?: string; targetLang?: string }) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-writing`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          text,
          tool,
          style: options?.style,
          language: options?.language,
          targetLang: options?.targetLang,
        }),
      });

      if (!response.ok) throw new Error('Failed to process request');

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '';
      setResult(content);
      return content;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return '';
    } finally {
      setLoading(false);
    }
  };

  return { loading, result, error, callAIWriting, setResult };
}
