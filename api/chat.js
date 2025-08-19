// api/chat.js
export const config = { runtime: 'edge' };

export default async function handler(req) {
  try {
    const { prompt = "" } = await req.json();

    const r = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        input: [
          { role: "system", content: "Eres un asistente experto en logística de viajes. Responde de forma clara, paso a paso, y con viñetas cuando convenga." },
          { role: "user", content: prompt }
        ]
      })
    });

    if (!r.ok) {
      const errText = await r.text();
      return new Response(JSON.stringify({ error: errText }), {
        status: r.status,
        headers: { "Content-Type": "application/json" }
      });
    }

    const data = await r.json();
    const reply =
      data?.output_text ??
      data?.choices?.[0]?.message?.content ??
      "Sin respuesta";

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store"
      }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
