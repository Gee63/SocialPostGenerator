import { Platform, PLATFORM_CONFIGS } from "../types";
import { Check, Instagram, Linkedin, Twitter, Facebook, Video, CheckSquare, Square } from "lucide-react";

interface PlatformSelectorProps {
  selectedPlatforms: Platform[];
  onChange: (platforms: Platform[]) => void;
}

const iconMap: Record<Platform, any> = {
  instagram: Instagram,
  linkedin: Linkedin,
  twitter: Twitter,
  facebook: Facebook,
  tiktok: Video,
};

export default function PlatformSelector({ selectedPlatforms, onChange }: PlatformSelectorProps) {
  const togglePlatform = (platform: Platform) => {
    if (selectedPlatforms.includes(platform)) {
      onChange(selectedPlatforms.filter((p) => p !== platform));
    } else {
      onChange([...selectedPlatforms, platform]);
    }
  };

  const isAllSelected = selectedPlatforms.length === 5;

  const toggleAll = () => {
    if (isAllSelected) {
      onChange([]);
    } else {
      onChange(["instagram", "linkedin", "twitter", "facebook", "tiktok"]);
    }
  };

  return (
    <div id="platform-selector-container" className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">
          Target Channels (Generate cross-channel captions at once)
        </label>
        <button
          id="btn-toggle-all-platforms"
          type="button"
          onClick={toggleAll}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
        >
          {isAllSelected ? "Deselect All" : "Select All"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {(["instagram", "linkedin", "twitter", "facebook", "tiktok"] as Platform[]).map((platform) => {
          const config = PLATFORM_CONFIGS[platform];
          const isSelected = selectedPlatforms.includes(platform);
          const IconComponent = iconMap[platform];

          return (
            <button
              key={platform}
              id={`platform-selector-option-${platform}`}
              type="button"
              onClick={() => togglePlatform(platform)}
              className={`relative flex items-center gap-2.5 p-3 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                isSelected
                  ? "border-slate-800 bg-slate-900 text-white shadow-xs"
                  : "border-slate-200 bg-white hover:border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <div
                className={`p-1.5 rounded-lg flex items-center justify-center ${
                  isSelected ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                <IconComponent className="w-4 h-4" />
              </div>
              
              <div className="min-w-0">
                <span className="block text-xs font-semibold truncate">
                  {config.label}
                </span>
              </div>

              {isSelected && (
                <div className="absolute right-2 top-2 w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-white stroke-[3px]" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
