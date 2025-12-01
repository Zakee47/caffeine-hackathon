import type { CompanyResearch } from '../backend';

// Note: In production, API keys should be retrieved from the backend
// This is a placeholder implementation for the frontend
const PERPLEXITY_API_KEY = import.meta.env.VITE_PERPLEXITY_API_KEY || '';
const PERPLEXITY_API_URL = 'https://api.perplexity.ai/chat/completions';

interface PerplexityMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface PerplexityResponse {
  id: string;
  model: string;
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/**
 * Fetches company research from Perplexity AI API
 * 
 * Note: In a production environment with API key management enabled,
 * this function should retrieve the API key from the backend instead of
 * using environment variables. The backend would call getApiKey('perplexity')
 * internally before making the HTTP outcall.
 * 
 * For now, this uses the environment variable as a fallback.
 */
export async function fetchCompanyResearchFromPerplexity(
  companyName: string,
  businessUrl: string
): Promise<CompanyResearch> {
  const systemPrompt = `You are a business research analyst. Analyze the provided company information and return a structured JSON response with the following fields:
- marketOverview: A brief overview of the market and industry landscape (2-3 sentences)
- customerBase: Description of the typical customer demographics and characteristics (2-3 sentences)
- psychographics: Target audience pain points, aspirations, and psychological drivers (2-3 sentences)
- brandVoice: Recommended brand voice and tone based on the company's positioning (2-3 sentences)
- usp: The unique selling proposition or key differentiator (1-2 sentences)
- cta: Recommended conversion path and call-to-action strategy (2-3 sentences)

Return ONLY valid JSON with these exact field names. Be concise and actionable.`;

  const userPrompt = `Research the company "${companyName}" with website ${businessUrl}. Provide comprehensive marketing insights including market overview, customer base, target audience psychographics, brand voice recommendations, unique selling proposition, and conversion strategy.`;

  const messages: PerplexityMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];

  try {
    const response = await fetch(PERPLEXITY_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'sonar-pro',
        messages,
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      throw new Error(`Perplexity API error: ${response.status} ${response.statusText}`);
    }

    const data: PerplexityResponse = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content in Perplexity response');
    }

    // Parse the JSON response
    const parsed = JSON.parse(content);

    return {
      marketOverview: parsed.marketOverview || '',
      customerBase: parsed.customerBase || '',
      psychographics: parsed.psychographics || '',
      brandVoice: parsed.brandVoice || '',
      usp: parsed.usp || '',
      cta: parsed.cta || '',
    };
  } catch (error) {
    console.error('Perplexity API error:', error);
    throw error;
  }
}
