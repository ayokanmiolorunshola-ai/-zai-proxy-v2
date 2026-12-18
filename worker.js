// zai-proxy-v2
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("POST only", { status: 405 });
    const { question, context } = await request.json();
    const prompt = "Question: " + question + "\nSearch results: " + (context || "") + "\nAnswer:";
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
    const answer = data.choices[0].message.content;
    return new Response(JSON.stringify({ answer }), {
      headers: { "Content-Type": "application/json", ...cors }
    });
  }
}

