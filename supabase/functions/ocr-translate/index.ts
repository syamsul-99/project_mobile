import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { imageBase64, targetLang } = await req.json();
    const openRouterKey = Deno.env.get("OPENROUTER_API_KEY") ?? "";

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openRouterKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Baca teks pada gambar ini, lalu terjemahkan ke bahasa ${targetLang}. Berikan hasil akhir HANYA berupa teks terjemahan saja.`,
                },
                { type: "image_url", image_url: { url: imageBase64 } },
              ],
            },
          ],
        }),
      },
    );

    const data = await response.json();

    if (!response.ok || !data.choices || data.choices.length === 0) {
      const errorMessage =
        data.error?.message ||
        JSON.stringify(data.error) ||
        "Gagal memproses gambar.";
      throw new Error(errorMessage);
    }

    return new Response(
      JSON.stringify({ translatedText: data.choices[0].message.content }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan tidak terduga.";
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
