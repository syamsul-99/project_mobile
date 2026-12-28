export type TranslateLang = "ja" | "en" | "id";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL =
  process.env.EXPO_PUBLIC_OPENROUTER_MODEL ?? "openrouter/free";

const LANGUAGE_LABELS: Record<TranslateLang, string> = {
  ja: "Japanese",
  en: "English",
  id: "Indonesian",
};

function getLanguageName(code: string): string {
  return LANGUAGE_LABELS[code as TranslateLang] ?? code;
}

function buildSystemPrompt(source: string, target: string): string {
  const sourceName = getLanguageName(source);
  const targetName = getLanguageName(target);

  if (target === "ja") {
    return `You are a precise translator. Translate the user's text from ${sourceName} to ${targetName}. Return the natural Japanese translation on the first line, and its romaji reading on the second line in parentheses. Do not add any extra explanation.`;
  }

  return `You are a precise translator. Translate the user's text from ${sourceName} to ${targetName}. Return only the translated text with no extra explanation, quotes, or notes.`;
}

type OpenRouterResponse = {
  choices?: {
    message?: {
      content?: string;
    };
  }[];
  error?: {
    message?: string;
  };
};

export async function translateAsync(
  text: string,
  source: string,
  target: string,
): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error(
      "API Key OpenRouter belum diatur di .env (EXPO_PUBLIC_OPENROUTER_API_KEY).",
    );
  }

  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Teks tidak boleh kosong.");
  }

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "X-Title": "Belajar Bahasa",
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        temperature: 0.2,
        messages: [
          { role: "system", content: buildSystemPrompt(source, target) },
          { role: "user", content: trimmed },
        ],
      }),
    });

    const data: OpenRouterResponse = await response.json();

    if (!response.ok) {
      throw new Error(
        data?.error?.message || `Gagal terhubung ke OpenRouter (${response.status}).`,
      );
    }

    const translated = data?.choices?.[0]?.message?.content?.trim();
    if (!translated) {
      throw new Error("OpenRouter tidak mengembalikan hasil terjemahan.");
    }

    return translated;
  } catch (error: any) {
    throw new Error(error?.message || "Terjadi kesalahan jaringan.");
  }
}

export function translateWithThen(
  text: string,
  source: string,
  target: string,
): Promise<string> {
  return translateAsync(text, source, target);
}
