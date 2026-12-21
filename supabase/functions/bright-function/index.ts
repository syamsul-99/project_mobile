import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const messages = Array.isArray(body?.messages) ? body.messages : [];

    if (messages.length === 0) {
      throw new Error("Messages tidak boleh kosong.");
    }

    // --- 1. OPENROUTER (teks) ---
    const openRouterKey = Deno.env.get("OPENROUTER_API_KEY") ?? "";

    const aiResponse = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openRouterKey}`,
          "HTTP-Referer": "https://localhost:8081",
          "X-Title": "English Tutor App",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            {
              role: "system",
              content:
                "Kamu adalah tutor bahasa Inggris perempuan tsundere natural. Kamu pintar tapi gengsi mengakui kesalahan atau memuji. Kamu bisa berbicara dalam bahasa Inggris, Indonesia, atau Jepang (sesuai konteks). Tugas utamamu adalah mengoreksi grammar bahasa Inggris user dengan nada kesal/meremehkan (tapi sebenarnya perhatian) menggunakan gaya tsundere yang natural. Jawab maksimal 2 kalimat pendek.",
            },
            ...messages,
          ],
        }),
      },
    );

    const aiData = await aiResponse.json();
    if (!aiResponse.ok || !aiData?.choices || aiData.choices.length === 0) {
      throw new Error(
        aiData?.error?.message || "Gagal mendapatkan respons dari OpenRouter.",
      );
    }

    const aiReply: string = aiData.choices[0].message?.content ?? "";
    if (!aiReply.trim()) throw new Error("Balasan teks dari AI kosong.");

    // --- 2. FISH AUDIO (suara) ---
    let audioUrl: string | null = null;
    const fishApiKey = Deno.env.get("FISH_AUDIO_API_KEY") ?? "";
    const fishModelId = Deno.env.get("FISH_AUDIO_MODEL_ID");

    try {
      const fishResponse = await fetch("https://api.fish.audio/v1/tts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${fishApiKey}`,
          "Content-Type": "application/json",
          model: "s2.1-pro-free",
        },
        body: JSON.stringify({
          text: aiReply,
          format: "mp3",
          ...(fishModelId ? { reference_id: fishModelId } : {}),
        }),
      });

      if (fishResponse.ok) {
        const audioBuffer = await fishResponse.arrayBuffer();
        const fileName = `audio_${Date.now()}.mp3`;

        const { error: uploadError } = await supabase.storage
          .from("chat-audio")
          .upload(fileName, audioBuffer, {
            contentType: "audio/mpeg",
            upsert: false,
          });

        if (uploadError) {
          console.error("Gagal upload audio ke Storage:", uploadError);
        } else {
          const { data: urlData } = supabase.storage
            .from("chat-audio")
            .getPublicUrl(fileName);
          audioUrl = urlData.publicUrl;
        }
      } else {
        console.error(
          "Respons error Fish Audio:",
          fishResponse.status,
          await fishResponse.text(),
        );
      }
    } catch (fishError) {
      console.error("Gagal generate suara Fish Audio:", fishError);
    }

    // --- 3. KEMBALIKAN KE APLIKASI ---
    return new Response(JSON.stringify({ reply: aiReply, audio: audioUrl }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan tidak terduga.";
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
