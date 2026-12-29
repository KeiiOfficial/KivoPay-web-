export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, history = [] } = req.body || {};

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ error: 'GROQ_API_KEY belum terpasang di Vercel.' });
    }

    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (item) =>
              item &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.content === 'string'
          )
          .slice(-12)
      : [];

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    };

    const messages = [
      {
        role: 'system',
        content:
          'Kamu adalah Nova Ai, asisten AI yang jelas, ramah, dan membantu. Jawab dalam bahasa yang sama dengan pengguna.',
      },
      ...safeHistory,
      { role: 'user', content: message.trim() },
    ];

    let modelToUse = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

    let response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({ model: modelToUse, messages }),
    });

    let data = await response.json();

    // Jika model tidak ada / tidak punya akses, ambil model aktif pertama dari Groq
    if (!response.ok && response.status === 400 && /model/i.test(data?.error?.message || '')) {
      const modelsRes = await fetch('https://api.groq.com/openai/v1/models', { headers });
      const modelsData = await modelsRes.json();
      const fallbackModel = (modelsData?.data || [])
        .map((m) => m.id)
        .find((id) => id && !/whisper|guard|prompt-guard|tts|embed/i.test(id));

      if (fallbackModel) {
        response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers,
          body: JSON.stringify({ model: fallbackModel, messages }),
        });
        data = await response.json();
      }
    }

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Gagal menghubungi Groq API.',
      });
    }

    const reply = data?.choices?.[0]?.message?.content?.trim() || 'Tidak ada balasan.';
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Terjadi kesalahan server.' });
  }
}
