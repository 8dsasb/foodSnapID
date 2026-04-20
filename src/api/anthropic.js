import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
})

const SYSTEM_PROMPT = `You are a food identification expert. Analyze the provided image of food and identify what it is. Then provide nutritional information per 100g serving.

Respond ONLY with a valid JSON object in this exact format:
{
  "name": "Food name",
  "description": "Brief description of the dish or food item",
  "nutrition": {
    "calories": number,
    "protein": number,
    "carbs": number,
    "fat": number
  }
}

For nutrition values, provide accurate estimates based on standard nutritional data. If the food has sauces, breading, or significant PREPARATION method, account for that in your estimates.`;

export async function analyzeFood(imageUrl) {
  const response = await fetch(imageUrl)
  const blob = await response.blob()
  const base64 = await blobToBase64(blob)

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: blob.type,
              data: base64,
            },
          },
          {
            type: 'text',
            text: 'Identify this food and provide its nutritional information per 100g.',
          },
        ],
      },
    ],
  })

  const content = message.content[0]
  if (content.type !== 'text') {
    throw new Error('Unexpected response from API')
  }

  const jsonMatch = content.text.match(/\{[\s\S*\}{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Could not parse food data from response')
  }

  try {
    return JSON.parse(content.text)
  } catch {
    const jsonStart = content.text.indexOf('{')
    const jsonEnd = content.text.lastIndexOf('}') + 1
    const jsonStr = content.text.slice(jsonStart, jsonEnd)
    return JSON.parse(jsonStr)
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}