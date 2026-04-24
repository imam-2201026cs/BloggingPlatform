import fetch from 'node-fetch';

export async function generateSummary(title, body) {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    console.warn('No GOOGLE_AI_API_KEY set; using fallback summary');
    return body.slice(0, 300).replace(/\s+/g, ' ').trim() + '...';
  }

  try {
    const prompt = `Write a concise, engaging ~200-word summary of the following blog post. Capture the key points and tone clearly.\n\nTitle: ${title}\n\nContent:\n${body}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 300, temperature: 0.7 }
        })
      }
    );

    const data = await response.json();
    const summary = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return summary || body.slice(0, 300) + '...';
  } catch (err) {
    console.error('Gemini API error:', err.message);
    return body.slice(0, 300).replace(/\s+/g, ' ').trim() + '...';
  }
}
