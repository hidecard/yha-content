import { ContentItem } from "../types";

// Declare global puter variable from Puter.js
declare var puter: any;

// Puter.ai chat function that wraps puter.ai.chat with streaming support
async function puterChat(prompt: string, model: string = 'gemini-3-flash-preview', stream: boolean = true): Promise<string> {
  if (stream) {
    const response = await (puter as any).ai.chat(prompt, {
      model: model,
      stream: true
    });
    
    let fullText = '';
    for await (const part of response) {
      if (part?.text) {
        fullText += part.text;
      }
    }
    return fullText;
  } else {
    const response = await (puter as any).ai.chat(prompt, {
      model: model
    });
    return response;
  }
}

// Helper to extract JSON from response text
function extractJSON(text: string): any {
  try {
    // Try parsing directly
    return JSON.parse(text);
  } catch {
    // Try finding JSON in the text
    const jsonMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

export const geminiService = {
  async generateIdeas(theme: string) {
    const prompt = `Generate 5-10 content ideas based on the theme: "${theme}". 
    IMPORTANT: The response MUST be in Myanmar language (Burmese script). 
    Return only a JSON array of objects with "title" and "description".`;
    
    const text = await puterChat(prompt, 'gemini-3-flash-preview');
    const result = extractJSON(text);
    return Array.isArray(result) ? result : [];
  },

  async generateDraft(title: string, description: string) {
    const prompt = `Write a complete, engaging social media post draft for:
    Title: "${title}"
    Context: "${description}"
    
    The draft should include:
    1. A powerful hook/intro
    2. The main body with value/info
    3. A clear call to action (CTA)
    4. Relevant emojis
    
    IMPORTANT: The response MUST be in Myanmar language (Burmese script).
    Return a JSON object with a single key "draft" containing the full text.`;

    const text = await puterChat(prompt, 'gemini-3-flash-preview');
    const result = extractJSON(text);
    return result || { draft: '' };
  },

  async getEngagementBooster(item: ContentItem, draftText?: string) {
    const prompt = `Analyze this content for pre-upload engagement optimization:
    Title: ${item.title}
    Draft Text: ${draftText || 'No draft yet'}
    Existing Performance: Views: ${item.totalViews}, Likes: ${item.totalLikes}, Comments: ${item.totalComments}
    Scheduled Platforms: ${[item.facebook && 'FB', item.tiktok && 'TT', item.telegram && 'TG'].filter(Boolean).join(', ')}

    Provide 3 specific strategies in Myanmar language to improve performance BEFORE UPLOAD:
    1. VIEWS: How to optimize the hook/thumbnail/headline for better reach.
    2. LIKES: How to increase emotional resonance or value.
    3. COMMENTS: A specific question or call-to-action to spark discussion.

    Return a JSON object with "viewsTips", "likesTips", and "commentsTips".`;

    const text = await puterChat(prompt, 'gemini-3-flash-preview');
    const result = extractJSON(text);
    return result || {};
  },

  async generateVisualIdeas(title: string, description: string) {
    const prompt = `Based on the content title: "${title}" and description: "${description}", 
    suggest creative visual ideas to produce assets for this post.
    1. Suggest 2 specific IMAGE IDEAS (composition, style, what to show).
    2. Suggest 1 short VIDEO IDEA (TikTok/Reels style script or visual hook).
    
    IMPORTANT: The response MUST be in Myanmar language (Burmese script).
    Return a JSON object with "imageIdeas" (array of strings) and "videoIdea" (string).`;

    const text = await puterChat(prompt, 'gemini-3-flash-preview');
    const result = extractJSON(text);
    return result || { imageIdeas: [], videoIdea: '' };
  },

  async generateFutureStrategy(existingTitles: string[], timeframe: 'week' | 'month') {
    const prompt = `You are a strategic content planner. Based on the following existing content titles: [${existingTitles.join(', ')}], 
    suggest a strategic content plan for the ${timeframe === 'week' ? 'NEXT WEEK (7 days)' : 'NEXT MONTH (30 days)'}. 
    Your goal is to suggest fresh, non-repetitive topics that complement the existing ones.
    Provide 5 specific content ideas. 
    IMPORTANT: The response MUST be in Myanmar language (Burmese script). 
    Return only a JSON array of objects with "title", "description", and "reasoning" (why this is good for the strategy).`;

    const text = await puterChat(prompt, 'gemini-3-flash-preview');
    const result = extractJSON(text);
    return Array.isArray(result) ? result : [];
  },

  async getGlobalEngagementAnalysis(items: ContentItem[]) {
    const dataSummary = items.map(i => ({
      title: i.title,
      views: i.totalViews,
      likes: i.totalLikes,
      comments: i.totalComments
    }));

    const prompt = `Analyze this engagement data: ${JSON.stringify(dataSummary)}.
    Identify underperforming content (low engagement rate) and provide 5 specific, actionable recommendations in Myanmar language to boost likes, views, and comments.
    Focus on hooks, thumbnails, and calls to action.
    Return a JSON array of objects with "target" (title or 'General'), "suggestion", and "priority" ('High' or 'Medium').`;

    const text = await puterChat(prompt, 'gemini-3-flash-preview');
    const result = extractJSON(text);
    return Array.isArray(result) ? result : [];
  },

  async optimizeEngagement(content: string) {
    const prompt = `Analyze this content draft for social media: "${content}".
    Provide specific tips in Myanmar language on how to improve this draft BEFORE PUBLISHING to maximize:
    1. Views (e.g., keyword optimization, hook)
    2. Likes (e.g., emotional connection, value)
    3. Comments (e.g., call to action, asking questions)
    Return a JSON object with keys "forViews", "forLikes", and "forComments", each being a string.`;

    const text = await puterChat(prompt, 'gemini-3-flash-preview');
    const result = extractJSON(text);
    return result || {};
  },

  async getPreUploadTips(item: ContentItem) {
    const prompt = `Analyze this specific upcoming content item:
    Title: ${item.title}
    Description: ${item.description}
    Upcoming Platforms: ${[item.facebook && 'Facebook', item.tiktok && 'TikTok', item.telegram && 'Telegram'].filter(Boolean).join(', ')}
    Upload Dates: FB:${item.fbUploadDate}, TT:${item.ttUploadDate}, TG:${item.tgUploadDate}
    
    Provide strategic engagement improvement tips in Myanmar language to be implemented BEFORE the upload date.
    Suggest 1 specific tip for increasing VIEWS, 1 for LIKES, and 1 for COMMENTS.
    Return a JSON object with keys "viewsTip", "likesTip", "commentsTip".`;

    const text = await puterChat(prompt, 'gemini-3-flash-preview');
    const result = extractJSON(text);
    return result || {};
  },

  async refineContent(content: string, type: 'hook' | 'rewrite' | 'hashtags') {
    const prompt = type === 'hook' 
      ? `Write 3 catchy hooks in Myanmar language for this content: "${content}"`
      : type === 'hashtags'
      ? `Suggest relevant trending hashtags (can be English/Myanmar) for this content: "${content}"`
      : `Rewrite this content in Myanmar language to be more engaging and polished, including emojis: "${content}"`;

    return await puterChat(prompt, 'gemini-3-flash-preview');
  },

  async getRecommendations(item: ContentItem) {
    const prompt = `Analyze this content status:
    Title: ${item.title}
    Description: ${item.description}
    Text Ready: ${item.textReady ? 'Yes' : 'No'}
    Image Ready: ${item.imageReady ? 'Yes' : 'No'}
    Video Ready: ${item.videoReady ? 'Yes' : 'No'}
    Platforms: ${[item.facebook && 'FB', item.tiktok && 'TT', item.telegram && 'TG'].filter(Boolean).join(', ')}
    Engagement: Likes:${item.totalLikes}, Views:${item.totalViews}

    Provide 3 specific task recommendations or improvements for this item in Myanmar language. 
    Return a JSON array of objects with "message", "type" (one of: 'improvement', 'missing', 'task'), and "priority" (one of: 'high', 'medium', 'low').`;

    const text = await puterChat(prompt, 'gemini-3-flash-preview');
    const result = extractJSON(text);
    return Array.isArray(result) ? result : [];
  }
};

