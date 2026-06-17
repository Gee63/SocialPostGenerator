export type Platform = "instagram" | "linkedin" | "twitter" | "facebook" | "tiktok";

export interface CaptionOption {
  label: string; // e.g., "Punchy Hook", "Storytelling Hooks"
  text: string;  // Fully formatted post with emojis
}

export interface VisualTips {
  detectedVibe: string;
  overlaySuggestion: string;
}

export interface GeneratedPost {
  platform: Platform;
  captions: CaptionOption[];
  hashtags: string[];
  visualTips: VisualTips;
}

export interface GenerationResponse {
  overallTuningIdea: string;
  posts: GeneratedPost[];
}

export interface SavedPost {
  id: string;
  timestamp: string;
  prompt: string;
  tone: string;
  imagePreviewUrl?: string; // Saved locally to show user
  data: GenerationResponse;
}

export interface ToneOption {
  value: string;
  label: string;
  emoji: string;
  description: string;
}

export const TONE_OPTIONS: ToneOption[] = [
  {
    value: "Professional",
    label: "Professional",
    emoji: "💼",
    description: "Authoritative, industry-expert, polished, and structured."
  },
  {
    value: "Witty",
    label: "Witty & Fun",
    emoji: "⚡",
    description: "Clever, humored, sarcastic, or charmingly playful."
  },
  {
    value: "Casual",
    label: "Casual",
    emoji: "☕",
    description: "Friendly, accessible, everyday chatty, conversational."
  },
  {
    value: "Inspirational",
    label: "Inspirational",
    emoji: "🌟",
    description: "Visionary, motivating, uplifting, and story-focused."
  },
  {
    value: "Educational",
    label: "Educational",
    emoji: "🎓",
    description: "Informative, clear, structured summary, value-rich."
  },
  {
    value: "Promotional",
    label: "Promotional",
    emoji: "🚀",
    description: "Persuasive, scarcity-driven, clear call-to-actions."
  }
];

export interface PlatformConfig {
  id: Platform;
  label: string;
  color: string;
  icon: string;
  charLimit: number;
  hashtagLimit: number;
  avatarPlaceholder: string;
  handlePlaceholder: string;
}

export const PLATFORM_CONFIGS: Record<Platform, PlatformConfig> = {
  instagram: {
    id: "instagram",
    label: "Instagram",
    color: "from-pink-500 via-red-500 to-yellow-500",
    icon: "Instagram",
    charLimit: 2200,
    hashtagLimit: 30,
    avatarPlaceholder: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
    handlePlaceholder: "studio.creator"
  },
  linkedin: {
    id: "linkedin",
    label: "LinkedIn",
    color: "bg-[#0A66C2]",
    icon: "Linkedin",
    charLimit: 3000,
    hashtagLimit: 10,
    avatarPlaceholder: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    handlePlaceholder: "Alex Rivera, Tech Strategist"
  },
  twitter: {
    id: "twitter",
    label: "X / Twitter",
    color: "bg-black",
    icon: "Twitter",
    charLimit: 280,
    hashtagLimit: 5,
    avatarPlaceholder: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop",
    handlePlaceholder: "@alex_rivera"
  },
  facebook: {
    id: "facebook",
    label: "Facebook",
    color: "bg-[#1877F2]",
    icon: "Facebook",
    charLimit: 63206,
    hashtagLimit: 15,
    avatarPlaceholder: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop",
    handlePlaceholder: "Alex Rivera Community"
  },
  tiktok: {
    id: "tiktok",
    label: "TikTok",
    color: "bg-neutral-900",
    icon: "Video",
    charLimit: 4000,
    hashtagLimit: 5,
    avatarPlaceholder: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop",
    handlePlaceholder: "@alexrivera.tok"
  }
};
