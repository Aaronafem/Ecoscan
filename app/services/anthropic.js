import axios from 'axios';

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

// Ingredients flagged as high biodiversity risk
const HIGH_RISK_INGREDIENTS = [
  'palm oil', 'palm kernel', 'soy', 'soybean', 'beef', 'leather',
  'cocoa', 'chocolate', 'coffee', 'shrimp', 'prawn', 'wood pulp',
  'rubber', 'sugarcane', 'sugar cane',
];

export function flagRiskyIngredients(ingredientsText) {
  if (!ingredientsText) return [];
  const lower = ingredientsText.toLowerCase();
  return HIGH_RISK_INGREDIENTS.filter(ingredient => lower.includes(ingredient));
}

export async function analyzeIngredients(ingredientsText, productName, apiKey) {
  const key = apiKey || process.env.EXPO_PUBLIC_ANTHROPIC_KEY;
  if (!key) throw new Error('No API key provided. Please add your Anthropic API key in Settings.');
  if (!ingredientsText) throw new Error('No ingredients data available for this product.');

  const flagged = flagRiskyIngredients(ingredientsText);

  const prompt = `You are an expert in biodiversity and environmental science. Analyze the following product and its ingredients for biodiversity impact.

Product: ${productName}
Ingredients: ${ingredientsText}
${flagged.length > 0 ? `High-risk ingredients detected: ${flagged.join(', ')}` : ''}

Please provide a JSON response with exactly this structure:
{
  "riskLevel": "high" | "medium" | "low",
  "riskScore": <number 1-10>,
  "summary": "<2 sentence plain-language summary of the overall biodiversity impact>",
  "impacts": [
    {
      "ingredient": "<ingredient name>",
      "ecosystem": "<ecosystem affected e.g. Tropical Rainforest, Ocean, Grassland>",
      "species": "<example species threatened>",
      "description": "<1-2 sentence explanation of the specific impact>",
      "severity": "high" | "medium" | "low"
    }
  ],
  "alternatives": [
    "<alternative product or ingredient suggestion>"
  ],
  "positives": "<any positive environmental aspects of this product, or null>"
}

Only include ingredients in impacts that actually have meaningful biodiversity consequences. Be specific and factual.`;

  try {
    const response = await axios.post(
      ANTHROPIC_API_URL,
      {
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      },
      {
        headers: {
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
      }
    );

    const text = response.data.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse AI response');
    return JSON.parse(jsonMatch[0]);

  } catch (error) {
    if (error.response?.status === 401) throw new Error('Invalid API key. Please check your key in Settings.');
    if (error.response?.status === 429) throw new Error('Rate limit hit. Please wait a moment and try again.');
    throw new Error('AI analysis failed: ' + error.message);
  }
}
export async function analyzeImageIngredients(base64Image, apiKey) {
  const key = apiKey || process.env.EXPO_PUBLIC_ANTHROPIC_KEY;
  if (!key) throw new Error('No API key provided. Please add your Anthropic API key in Settings.');

  try {
    const response = await axios.post(
      ANTHROPIC_API_URL,
      {
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2048,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/jpeg',
                  data: base64Image,
                },
              },
              {
                type: 'text',
                text: `You are an expert in biodiversity and environmental science. Look at this product label or ingredients list and analyze it for biodiversity impact.

First, extract the product name and ingredients from the image. Then provide a JSON response with exactly this structure:
{
  "productName": "<product name found in image or 'Unknown Product'>",
  "ingredientsText": "<full ingredients text extracted from image>",
  "riskLevel": "high" | "medium" | "low",
  "riskScore": <number 1-10>,
  "summary": "<2 sentence plain-language summary of the overall biodiversity impact>",
  "impacts": [
    {
      "ingredient": "<ingredient name>",
      "ecosystem": "<ecosystem affected>",
      "species": "<example species threatened>",
      "description": "<1-2 sentence explanation>",
      "severity": "high" | "medium" | "low"
    }
  ],
  "alternatives": ["<alternative suggestion>"],
  "positives": "<positive environmental aspects or null>"
}

If you cannot read the label clearly, still return valid JSON with riskLevel "low" and a summary explaining the image was unclear.`,
              },
            ],
          },
        ],
      },
      {
        headers: {
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
      }
    );

    const text = response.data.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse AI response');
    return JSON.parse(jsonMatch[0]);

  } catch (error) {
    if (error.response?.status === 401) throw new Error('Invalid API key. Please check your key in Settings.');
    if (error.response?.status === 429) throw new Error('Rate limit hit. Please wait a moment and try again.');
    throw new Error('Image analysis failed: ' + error.message);
  }
}