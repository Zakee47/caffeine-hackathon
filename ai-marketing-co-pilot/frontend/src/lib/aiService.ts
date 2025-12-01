import type { Message, CompanyResearch } from '../backend';

interface MarketingContext {
  industry?: string;
  targetAudience?: string;
  campaignGoal?: string;
  platform?: string;
  companyResearch?: CompanyResearch;
}

function extractContext(userMessage: string, history: Message[], companyResearch?: CompanyResearch): MarketingContext {
  const context: MarketingContext = {
    companyResearch,
  };
  const allText = [userMessage, ...history.map(m => m.content)].join(' ').toLowerCase();

  // Extract industry
  const industries = ['fitness', 'tech', 'saas', 'ecommerce', 'retail', 'healthcare', 'finance', 'education', 'food', 'fashion', 'real estate', 'automotive'];
  for (const industry of industries) {
    if (allText.includes(industry)) {
      context.industry = industry;
      break;
    }
  }

  // Extract target audience
  const audiences = ['millennials', 'gen z', 'baby boomers', 'professionals', 'students', 'parents', 'entrepreneurs', 'small business', 'b2b', 'b2c'];
  for (const audience of audiences) {
    if (allText.includes(audience)) {
      context.targetAudience = audience;
      break;
    }
  }

  // Extract platform
  const platforms = ['instagram', 'facebook', 'tiktok', 'linkedin', 'twitter', 'youtube', 'email', 'social media'];
  for (const platform of platforms) {
    if (allText.includes(platform)) {
      context.platform = platform;
      break;
    }
  }

  // Extract campaign goal
  if (allText.includes('awareness') || allText.includes('brand')) {
    context.campaignGoal = 'brand awareness';
  } else if (allText.includes('conversion') || allText.includes('sales')) {
    context.campaignGoal = 'conversions';
  } else if (allText.includes('engagement')) {
    context.campaignGoal = 'engagement';
  } else if (allText.includes('launch') || allText.includes('new product')) {
    context.campaignGoal = 'product launch';
  }

  return context;
}

function generateCampaignIdeas(context: MarketingContext): string {
  const ideas: string[] = [];
  const industry = context.industry || 'your industry';
  const audience = context.targetAudience || 'your target audience';
  const research = context.companyResearch;

  ideas.push(`**Campaign Concept Ideas for ${industry}:**\n`);
  
  if (research?.usp) {
    ideas.push(`**Leveraging Your USP**: ${research.usp}\n`);
  }
  
  ideas.push(`1. **Storytelling Series**: Create a multi-part content series showcasing real customer success stories. This builds authenticity and emotional connection with ${audience}.\n`);
  
  ideas.push(`2. **Interactive Challenge**: Launch a 7-day or 30-day challenge that encourages ${audience} to engage with your brand daily. Include user-generated content opportunities.\n`);
  
  ideas.push(`3. **Behind-the-Scenes Campaign**: Show the human side of your brand with behind-the-scenes content, team spotlights, and process reveals.\n`);
  
  if (context.platform?.includes('social')) {
    ideas.push(`4. **Social Media Takeover**: Partner with micro-influencers in the ${industry} space for authentic content that resonates with ${audience}.\n`);
  }
  
  if (research?.psychographics) {
    ideas.push(`\n**Audience Insights**: ${research.psychographics}\n`);
  }

  return ideas.join('\n');
}

function generateAdCopy(context: MarketingContext): string {
  const copies: string[] = [];
  const industry = context.industry || 'your industry';
  const audience = context.targetAudience || 'your audience';
  const research = context.companyResearch;

  copies.push(`**Ad Copy Variations:**\n`);
  
  if (research?.brandVoice) {
    copies.push(`**Brand Voice Guidance**: ${research.brandVoice}\n`);
  }
  
  copies.push(`**Headline 1 (Problem-Focused):**\n"Struggling with [pain point]? Here's how ${industry} leaders are solving it."\n`);
  
  copies.push(`**Headline 2 (Benefit-Driven):**\n"Transform your [outcome] in just [timeframe] - Join ${audience} who've already succeeded."\n`);
  
  copies.push(`**Headline 3 (Curiosity-Based):**\n"The ${industry} secret that ${audience} don't want you to know about."\n`);
  
  if (research?.usp) {
    copies.push(`**USP-Focused Headline:**\n"${research.usp}"\n`);
  }
  
  copies.push(`**Body Copy Framework:**\n- Hook: Start with a relatable problem or surprising statistic\n- Value: Explain your unique solution\n- Social Proof: Include testimonials or results\n- CTA: Clear, action-oriented next step\n`);
  
  if (research?.cta) {
    copies.push(`\n**Recommended CTA Strategy**: ${research.cta}\n`);
  }

  return copies.join('\n');
}

function generateSocialContent(context: MarketingContext): string {
  const content: string[] = [];
  const platform = context.platform || 'social media';
  const audience = context.targetAudience || 'your audience';
  const research = context.companyResearch;

  content.push(`**Social Content Themes for ${platform}:**\n`);
  
  if (research?.brandVoice) {
    content.push(`**Brand Voice**: ${research.brandVoice}\n`);
  }
  
  content.push(`**Theme 1: Educational Content**\n- Quick tips and how-to guides\n- Industry insights and trends\n- Common mistakes to avoid\n- Best practices for ${audience}\n`);
  
  content.push(`**Theme 2: Engagement Posts**\n- Polls and questions\n- Fill-in-the-blank posts\n- "This or That" comparisons\n- Caption contests\n`);
  
  content.push(`**Theme 3: Value-Driven Content**\n- Free resources and templates\n- Exclusive insights\n- Case studies and success stories\n- Expert interviews\n`);
  
  if (research?.psychographics) {
    content.push(`\n**Audience Insights to Consider**: ${research.psychographics}\n`);
  }
  
  content.push(`**Posting Strategy:**\n- Mix 60% educational, 30% engaging, 10% promotional\n- Post consistently at optimal times for ${audience}\n- Use relevant hashtags and trending topics\n- Respond to comments within 1 hour\n`);

  return content.join('\n');
}

function generateCampaignHooks(context: MarketingContext): string {
  const hooks: string[] = [];
  const industry = context.industry || 'your industry';
  const audience = context.targetAudience || 'your audience';
  const research = context.companyResearch;

  hooks.push(`**Compelling Campaign Hooks:**\n`);
  
  if (research?.usp) {
    hooks.push(`**Your USP Hook**: "${research.usp}"\n`);
  }
  
  hooks.push(`1. **The Transformation Hook**: "From [current state] to [desired state] in [timeframe]"\nExample: "From struggling startup to industry leader in 90 days"\n`);
  
  hooks.push(`2. **The Exclusive Hook**: "Join [number] ${audience} who've already discovered [benefit]"\nExample: "Join 10,000+ professionals who've already 3x their productivity"\n`);
  
  hooks.push(`3. **The Challenge Hook**: "Can you [achieve goal] without [common method]?"\nExample: "Can you grow your business without spending on ads?"\n`);
  
  hooks.push(`4. **The Urgency Hook**: "[Benefit] before [deadline/consequence]"\nExample: "Master ${industry} marketing before your competitors do"\n`);
  
  hooks.push(`5. **The Curiosity Hook**: "The [surprising fact] about ${industry} that changes everything"\nExample: "The counterintuitive strategy that 10x our conversions"\n`);
  
  if (research?.psychographics) {
    hooks.push(`\n**Target Audience Pain Points**: ${research.psychographics}\n`);
  }

  return hooks.join('\n');
}

function generateStrategy(context: MarketingContext): string {
  const strategy: string[] = [];
  const industry = context.industry || 'your industry';
  const audience = context.targetAudience || 'your audience';
  const goal = context.campaignGoal || 'your goals';
  const research = context.companyResearch;

  strategy.push(`**Strategic Marketing Plan for ${goal}:**\n`);
  
  if (research?.marketOverview) {
    strategy.push(`**Market Context**: ${research.marketOverview}\n`);
  }
  
  if (research?.customerBase) {
    strategy.push(`**Your Customer Base**: ${research.customerBase}\n`);
  }
  
  strategy.push(`**Phase 1: Research & Planning (Week 1-2)**\n- Conduct audience research and create detailed personas\n- Analyze competitor campaigns in ${industry}\n- Define clear KPIs and success metrics\n- Map customer journey touchpoints\n`);
  
  strategy.push(`**Phase 2: Content Creation (Week 3-4)**\n- Develop core messaging framework\n- Create content calendar for ${audience}\n- Design visual assets and brand materials\n- Prepare A/B testing variations\n`);
  
  strategy.push(`**Phase 3: Launch & Optimize (Week 5-8)**\n- Soft launch to test audience\n- Monitor engagement and conversion metrics\n- Iterate based on performance data\n- Scale successful elements\n`);
  
  strategy.push(`**Key Success Factors:**\n- Authenticity: Speak directly to ${audience} pain points\n- Consistency: Maintain regular touchpoints across channels\n- Value-First: Lead with education before promotion\n- Data-Driven: Make decisions based on metrics, not assumptions\n`);
  
  if (research?.cta) {
    strategy.push(`\n**Conversion Strategy**: ${research.cta}\n`);
  }

  return strategy.join('\n');
}

export async function generateAIResponse(
  userMessage: string, 
  conversationHistory: Message[],
  companyResearch?: CompanyResearch
): Promise<string> {
  // Simulate AI thinking time
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

  const context = extractContext(userMessage, conversationHistory, companyResearch);
  const lowerMessage = userMessage.toLowerCase();

  // Determine what type of response to generate
  if (lowerMessage.includes('ad copy') || lowerMessage.includes('headline') || lowerMessage.includes('copy')) {
    return generateAdCopy(context);
  } else if (lowerMessage.includes('social') || lowerMessage.includes('content theme') || lowerMessage.includes('post')) {
    return generateSocialContent(context);
  } else if (lowerMessage.includes('hook') || lowerMessage.includes('headline') || lowerMessage.includes('attention')) {
    return generateCampaignHooks(context);
  } else if (lowerMessage.includes('strategy') || lowerMessage.includes('plan') || lowerMessage.includes('approach')) {
    return generateStrategy(context);
  } else if (lowerMessage.includes('campaign') || lowerMessage.includes('idea')) {
    return generateCampaignIdeas(context);
  } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    let greeting = `Hello! I'm your AI Marketing Co-Pilot. I'm here to help you generate creative marketing ideas and strategies.\n\n`;
    
    if (companyResearch) {
      greeting += `I've analyzed your company and have insights about your market, customers, and brand positioning to provide personalized recommendations.\n\n`;
    }
    
    greeting += `I can assist you with:\n- Campaign concept development\n- Ad copy and headlines\n- Social media content themes\n- Campaign hooks and messaging\n- Marketing strategies and plans\n\nTo get started, tell me about:\n- Your campaign goals\n- Your target audience\n- Your industry\n- The platforms you're focusing on\n\nWhat would you like to work on today?`;
    
    return greeting;
  } else {
    // General response with multiple suggestions
    const response: string[] = [];
    response.push(`Great question! Let me help you with some ideas for ${context.industry || 'your business'}.\n`);
    
    if (companyResearch) {
      response.push(`Based on your company research, I'll tailor these suggestions to your unique market position.\n`);
    }
    
    response.push(generateCampaignIdeas(context));
    response.push(`\n**Next Steps:**\n- Would you like me to develop ad copy for any of these concepts?\n- Should we dive deeper into a specific campaign idea?\n- Do you need help with social media content planning?\n\nLet me know what you'd like to explore further!`);
    return response.join('\n');
  }
}
