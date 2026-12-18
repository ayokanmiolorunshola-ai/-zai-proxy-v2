// zai-proxy-v3
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("POST only", { status: 405 });

    try {
      const body = await request.json();
      const question = body.question || "";
      const context = body.context || "";
      const prompt = "Question: " + question + "\nSearch results: " + context + "\nAnswer:";

      const res = await fetch("https://api.z.ai/api/paas/v4/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + env.ZAI_API_KEY
        },
        body: JSON.stringify({
          model: "glm-4.7-flash",
          messages: [{ role: "user", content: prompt }]
        })
      });

      const data = await res.json();

      if (!res.ok || !data.choices) {
        return new Response(JSON.stringify({
          answer: "Z.ai error: " + JSON.stringify(data)
        }), {
          headers: { "Content-Type": "application/json", ...cors }
        });
      }

      const answer = data.choices[0].message.content;
      return new Response(JSON.stringify({ answer }), {
        headers: { "Content-Type": "application/json", ...cors }
      });
    } catch (e) {
      return new Response(JSON.stringify({
        answer: "Worker error: " + e.message
      }), {
        headers: { "Content-Type": "application/json", ...cors }
      });
    }
  }
}

