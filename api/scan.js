// Vercel Serverless Function: /api/scan
// Analysiert ein komprimiertes Sucher-Standbild mit Gemini 2.5 Flash
// und liefert normalisierte Kompositions-Koordinaten (0.0–1.0) als Structured JSON.

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const SYSTEM_PROMPT = `You are an elite editorial and street photographer acting as a real-time camera viewfinder composition director.
Analyze the provided camera viewfinder frame and select the single strongest photographic crop inside the frame.

Apply strict professional photography composition principles:
1. Rule of Thirds & Golden Ratio: Place the primary focal point (eyes, subject center, architectural focal edge) on or near a thirds intersection rather than dead center unless strong symmetry justifies centering.
2. Subject Isolation & Clean Edges: Eliminate distracting clutter, bright edge bleed, or cut-off limbs at the frame borders.
3. Leading Lines & Geometry: Align natural diagonals, roads, arches, horizons, and light beams to pull the eye toward the hero subject.
4. Light & Contrast: Favor pockets of warm key light, crisp rim light, silhouettes, or high-contrast tonal separation.
5. Aspect Ratio Fidelity: Keep the crop proportions harmonious with the requested camera aspect ratio.

Return ONLY valid JSON matching the schema:
- x, y: Top-left corner of the ideal crop box (normalized 0.0 to 1.0, where 0.0 is left/top and 1.0 is right/bottom).
- width, height: Size of the ideal crop box (normalized 0.18 to 0.94), ensuring x + width <= 0.98 and y + height <= 0.98.
- subjectLabel: Short, concise English name of the detected main subject in all lowercase (2 to 4 words, e.g. "orange lifebuoy ring", "palm tree silhouette", "vintage car headlight").
- recommendedZoom: Exact decimal number between 0.5 and 5.0 (e.g. 2.2) needed to frame the subject perfectly full-frame without clipping.
- tip: One ultra-concise, inspiring, actionable composition tip (max 6 words, English, e.g. "Frame the palm against the sky" or "Place horizon on lower third").`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    x: {
      type: 'NUMBER',
      description: 'Normalized top-left X coordinate of the optimal crop (0.0 to 0.80)',
    },
    y: {
      type: 'NUMBER',
      description: 'Normalized top-left Y coordinate of the optimal crop (0.0 to 0.80)',
    },
    width: {
      type: 'NUMBER',
      description: 'Normalized width of the optimal crop (0.18 to 0.94)',
    },
    height: {
      type: 'NUMBER',
      description: 'Normalized height of the optimal crop (0.18 to 0.94)',
    },
    subjectLabel: {
      type: 'STRING',
      description: 'Short, concise lowercase English name for the detected main subject (2-4 words, e.g. "orange lifebuoy ring")',
    },
    recommendedZoom: {
      type: 'NUMBER',
      description: 'Exact decimal zoom factor between 0.5 and 5.0 (e.g. 2.2) needed to frame the subject perfectly',
    },
    tip: {
      type: 'STRING',
      description: 'Short, actionable composition tip (max 6 words)',
    },
  },
  required: ['x', 'y', 'width', 'height', 'subjectLabel', 'recommendedZoom', 'tip'],
};

// Begrenzt und bereinigt die zurückgegebenen Koordinaten serverseitig
function sanitizeResult(raw) {
  const rx = Number(raw?.x);
  const ry = Number(raw?.y);
  const rw = Number(raw?.width);
  const rh = Number(raw?.height);

  if (![rx, ry, rw, rh].every(Number.isFinite)) {
    return null;
  }

  const width = Number(Math.min(0.94, Math.max(0.18, rw)).toFixed(4));
  const height = Number(Math.min(0.94, Math.max(0.18, rh)).toFixed(4));
  const x = Number(Math.min(0.98 - width, Math.max(0.02, rx)).toFixed(4));
  const y = Number(Math.min(0.98 - height, Math.max(0.02, ry)).toFixed(4));

  const rawLabel =
    typeof raw?.subjectLabel === 'string'
      ? raw.subjectLabel
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, ' ')
      : '';
  const subjectLabel = rawLabel.length > 0 ? rawLabel.slice(0, 48) : 'main focal subject';

  const parsedZoom = Number(raw?.recommendedZoom);
  const fallbackZoom = Math.min(5.0, Math.max(0.5, 0.85 / Math.max(width, height)));
  const recommendedZoom = Number(
    Math.min(5.0, Math.max(0.5, Number.isFinite(parsedZoom) ? parsedZoom : fallbackZoom)).toFixed(1)
  );

  const tip =
    typeof raw?.tip === 'string' && raw.tip.trim().length > 0
      ? raw.tip.trim().slice(0, 64)
      : 'Align subject on rule of thirds';

  return { x, y, width, height, subjectLabel, recommendedZoom, tip };
}

  const width = Number(Math.min(0.94, Math.max(0.18, rw)).toFixed(4));
  const height = Number(Math.min(0.94, Math.max(0.18, rh)).toFixed(4));
  const x = Number(Math.min(0.98 - width, Math.max(0.02, rx)).toFixed(4));
  const y = Number(Math.min(0.98 - height, Math.max(0.02, ry)).toFixed(4));

  const allowedZooms = new Set(['.5x', '1x', '2x', '4x']);
  const recommendedZoom = allowedZooms.has(raw?.recommendedZoom)
    ? raw.recommendedZoom
    : width < 0.48
      ? '2x'
      : '1x';

  const tip =
    typeof raw?.tip === 'string' && raw.tip.trim().length > 0
      ? raw.tip.trim().slice(0, 64)
      : 'Align subject on rule of thirds';

  return { x, y, width, height, recommendedZoom, tip };
}

export default async function handler(req, res) {
  // CORS-Header für lokale Entwicklung & Preview-Deployments
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // 503 signalisiert dem Frontend den lautlosen lokalen Fallback
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { image, aspectRatio = '3:4' } = body;

    if (!image || typeof image !== 'string') {
      return res.status(400).json({ error: 'Missing base64 JPEG image' });
    }

    // Optionales Data-URL-Präfix entfernen
    const match = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    const mimeType = match ? match[1] : 'image/jpeg';
    const base64Data = match ? match[2] : image;

    const geminiResponse = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Target viewfinder aspect ratio: ${aspectRatio}. Find the strongest photographic crop box (normalized 0.0-1.0), a lowercase 2-4 word subjectLabel, an exact decimal recommendedZoom (0.5 to 5.0), and one short composition tip.`,
              },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 256,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
    });

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text().catch(() => '');
      return res.status(502).json({
        error: 'Gemini Vision request failed',
        status: geminiResponse.status,
        details: errorText.slice(0, 200),
      });
    }

    const geminiJson = await geminiResponse.json();
    const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return res.status(502).json({ error: 'Empty response from Gemini Vision' });
    }

    const parsed = JSON.parse(rawText);
    const sanitized = sanitizeResult(parsed);

    if (!sanitized) {
      return res.status(502).json({ error: 'Invalid composition coordinates returned' });
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(sanitized);
  } catch (err) {
    return res.status(500).json({
      error: 'Internal scan error',
      message: err?.message || 'Unknown error',
    });
  }
}
