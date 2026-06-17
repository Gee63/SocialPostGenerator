import React, { useState } from "react";
import { Platform, GeneratedPost, PLATFORM_CONFIGS } from "../types";
import { 
  Heart, MessageCircle, Share2, Repeat, Copy, Check, Info, Sparkles, 
  Layers, Globe, ThumbsUp, Bookmark, Send, ExternalLink, Video
} from "lucide-react";

interface PlatformMockupProps {
  post: GeneratedPost;
  selectedCaptionText: string;
  uploadedImagePreviewUrl: string | null;
  topicPrompt: string;
}

export default function PlatformMockup({ 
  post, 
  selectedCaptionText, 
  uploadedImagePreviewUrl,
  topicPrompt 
}: PlatformMockupProps) {
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 240) + 42);
  const [isShared, setIsShared] = useState(false);

  const config = PLATFORM_CONFIGS[post.platform];

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(selectedCaptionText);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  const handleCopyAll = () => {
    const fullPost = `${selectedCaptionText}\n\n${post.hashtags.join(" ")}`;
    navigator.clipboard.writeText(fullPost);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleLikeToggle = () => {
    if (isLiked) {
      setLikeCount((prev) => prev - 1);
    } else {
      setLikeCount((prev) => prev + 1);
    }
    setIsLiked(!isLiked);
  };

  const handleShareToggle = () => {
    setIsShared(true);
    setTimeout(() => setIsShared(false), 2000);
  };

  // Build a smart mockup visual container.
  // If user uploaded an image -> render it.
  // If not -> Build a high-quality visual poster suggestion displaying the detected/suggested vibe
  const renderMockupImage = () => {
    if (uploadedImagePreviewUrl) {
      return (
        <div id="mockup-img-holder" className="relative w-full overflow-hidden bg-slate-100 max-h-96 flex items-center justify-center">
          <img 
            src={uploadedImagePreviewUrl} 
            alt="Asset mockup" 
            referrerPolicy="no-referrer"
            className="w-full h-auto object-cover"
          />
          {post.visualTips.overlaySuggestion && (
            <div id="mockup-overlay-suggestion" className="absolute bottom-2 left-2 right-2 bg-black/75 backdrop-blur-xs p-2.5 rounded-lg border border-white/10 text-white text-xs">
              <span className="font-semibold text-indigo-400 block mb-0.5">💡 suggested Edit Overlay:</span>
              <p className="opacity-90 leading-normal">{post.visualTips.overlaySuggestion}</p>
            </div>
          )}
        </div>
      );
    }

    // Creative suggested color gradient palettes
    const gradients = [
      "bg-gradient-to-tr from-slate-900 to-indigo-950 text-white",
      "bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 text-white",
      "bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 text-white",
      "bg-gradient-to-tr from-rose-950 to-neutral-900 text-white",
      "bg-gradient-to-br from-blue-900 to-cyan-900 text-white"
    ];

    // Pick a stable index based on platform or topic length
    const gradientIdx = (post.platform.length + topicPrompt.length) % gradients.length;
    const gradientClass = gradients[gradientIdx];

    return (
      <div id="fallback-graphic-generator" className={`relative w-full aspect-video ${gradientClass} p-6 flex flex-col justify-between overflow-hidden border-y border-slate-200/10`}>
        {/* Absolute design grid background detail for tech aesthetic */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />
        
        {/* Floating elements */}
        <div className="flex justify-between items-start relative z-10">
          <span className="px-2.5 py-1 bg-white/10 backdrop-blur-md rounded-md text-[10px] font-mono tracking-widest text-indigo-300 uppercase">
            Suggested Creative
          </span>
          <Sparkles className="w-4 h-4 text-amber-400 opacity-80" />
        </div>

        {/* Dynamic Graphic Content */}
        <div className="relative z-10 my-4">
          <h4 className="text-sm font-semibold tracking-wider text-white/60 font-mono uppercase text-xs mb-1">
            Visual Guide Title Hook
          </h4>
          <p className="text-base font-bold text-white tracking-tight leading-snug max-w-md line-clamp-3">
            "{topicPrompt}"
          </p>
        </div>

        {/* Overlay context feedback */}
        <div className="relative z-10 bg-black/40 backdrop-blur-xs border border-white/5 p-2 rounded-lg mt-2">
          <div className="flex gap-1.5 items-start">
            <Layers className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" />
            <div className="text-[11px]">
              <span className="font-semibold text-white">Suggested vibe: </span>
              <span className="text-slate-300">{post.visualTips.detectedVibe}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render Platform-specific headers & interactivity
  switch (post.platform) {
    case "linkedin":
      return (
        <div id="mockup-linkedin" className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow">
          {/* Main header */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src={config.avatarPlaceholder} 
                alt="LinkedIn Avatar" 
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full border border-slate-100 object-cover" 
              />
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-tight">
                  {config.handlePlaceholder}
                </h4>
                <p className="text-xs text-slate-500">
                  Creator & Professional Publisher • 1st
                </p>
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <span>Just now</span>
                  <span>•</span>
                  <Globe className="w-3 h-3" />
                </div>
              </div>
            </div>
          </div>

          {/* Body Text */}
          <div className="px-4 pb-3">
            <div className="text-slate-800 text-sm whitespace-pre-wrap leading-relaxed select-text">
              {selectedCaptionText}
            </div>
            
            {post.hashtags.length > 0 && (
              <div id="linkedin-hashtags" className="mt-3 flex flex-wrap gap-1 text-xs font-semibold text-[#0A66C2]">
                {post.hashtags.map((tag) => (
                  <span key={tag} className="hover:underline cursor-pointer">{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Visual Media item */}
          {renderMockupImage()}

          {/* Count values */}
          <div className="px-4 py-2 border-b border-slate-150 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <div className="flex -space-x-1">
                <span className="w-4 h-4 rounded-full bg-blue-500 text-white flex items-center justify-center text-[8px]">👍</span>
                <span className="w-4 h-4 rounded-full bg-red-400 text-white flex items-center justify-center text-[8px]">❤️</span>
              </div>
              <span className="ml-1">{isLiked ? likeCount : likeCount} likes</span>
            </div>
            <div>
              <span>{Math.floor(likeCount * 0.15) + 2} comments • {Math.floor(likeCount * 0.08)} reposts</span>
            </div>
          </div>

          {/* Action Links */}
          <div className="px-2 py-1 bg-slate-50/50 flex justify-between gap-1 text-slate-600 font-semibold text-xs">
            <button 
              id="like-btn"
              onClick={handleLikeToggle}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer ${
                isLiked ? "text-[#0A66C2]" : "text-slate-650"
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Like</span>
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-slate-100 transition-colors">
              <MessageCircle className="w-4 h-4" />
              <span>Comment</span>
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-slate-100 transition-colors">
              <Repeat className="w-4 h-4" />
              <span>Repost</span>
            </button>
            <button 
              onClick={handleShareToggle}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{isShared ? "Sent!" : "Send"}</span>
            </button>
          </div>

          {/* Action copy panel */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              id="btn-copy-caption"
              onClick={handleCopyCaption}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              {copiedCaption ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Caption Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Caption</span>
                </>
              )}
            </button>
            <button
              id="btn-copy-all"
              onClick={handleCopyAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              {copiedAll ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>All Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-300" />
                  <span>Copy Content + Tags</span>
                </>
              )}
            </button>
          </div>
        </div>
      );

    case "instagram":
      return (
        <div id="mockup-instagram" className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow">
          {/* IG header */}
          <div className="p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-[2px] rounded-full bg-gradient-to-tr from-yellow-500 via-rose-500 to-purple-600">
                <img 
                  src={config.avatarPlaceholder} 
                  alt="IG Avatar" 
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full border border-white object-cover" 
                />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">
                  {config.handlePlaceholder}
                </h4>
                <p className="text-[10px] text-slate-500">Suggested post</p>
              </div>
            </div>
            <button className="text-slate-700 font-bold text-lg select-none px-2">•••</button>
          </div>

          {/* Visual Media item */}
          {renderMockupImage()}

          {/* Core Action Icons */}
          <div className="p-3 pb-2 flex items-center justify-between">
            <div className="flex items-center gap-4 text-slate-800">
              <button 
                id="ig-like-icon"
                onClick={handleLikeToggle}
                className="transition-transform active:scale-125 focus:outline-none cursor-pointer"
              >
                <Heart className={`w-6 h-6 ${isLiked ? "fill-rose-500 text-rose-500 animate-pulse" : "text-slate-800"}`} />
              </button>
              <MessageCircle className="w-6 h-6 hover:text-slate-600" />
              <Send className="w-5.5 h-5.5 -rotate-12 hover:text-slate-600" />
            </div>
            <Bookmark className="w-6 h-6 text-slate-800 hover:text-slate-650" />
          </div>

          {/* Likes details */}
          <div className="px-4 text-xs font-bold text-slate-950">
            {likeCount.toLocaleString()} likes
          </div>

          {/* Comments and captions block */}
          <div className="px-4 pt-1.5 pb-4 space-y-1.5">
            <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap select-text">
              <span className="font-bold text-slate-950 mr-1.5">{config.handlePlaceholder}</span>
              {selectedCaptionText}
            </p>

            {post.hashtags.length > 0 && (
              <div id="ig-hashtags" className="flex flex-wrap gap-1 text-xs text-[#00376B]">
                {post.hashtags.map((tag) => (
                  <span key={tag} className="hover:underline cursor-pointer">{tag}</span>
                ))}
              </div>
            )}
            
            <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
              Just now • Sponsored AI Guide
            </p>
          </div>

          {/* Copy Panel */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              onClick={handleCopyCaption}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-705 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              {copiedCaption ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Caption</span>
                </>
              )}
            </button>
            <button
              onClick={handleCopyAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              {copiedAll ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied All</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-300" />
                  <span>Copy Caption + Tags</span>
                </>
              )}
            </button>
          </div>
        </div>
      );

    case "twitter":
      return (
        <div id="mockup-twitter" className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow">
          {/* Twitter Context */}
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img 
                  src={config.avatarPlaceholder} 
                  alt="Twitter Avatar" 
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover" 
                />
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 truncate">
                    Alex Rivera
                  </h4>
                  <p className="text-xs text-slate-500 truncate">
                    {config.handlePlaceholder}
                  </p>
                </div>
              </div>
              <span className="text-xs bg-black text-white px-2.5 py-1 rounded-full font-bold">
                Follow
              </span>
            </div>

            {/* Post text */}
            <div className="mt-3 text-slate-900 text-[15px] whitespace-pre-wrap leading-relaxed select-text">
              {selectedCaptionText}
            </div>

            {/* Tags */}
            {post.hashtags.length > 0 && (
              <div id="twitter-hashtags" className="mt-2.5 flex flex-wrap gap-1 text-[13px] text-indigo-600">
                {post.hashtags.map((tag) => (
                  <span key={tag} className="hover:underline cursor-pointer">{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Media item rendering */}
          {renderMockupImage()}

          {/* Twitter metrics interactions */}
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/10">
            <button 
              onClick={handleLikeToggle}
              className={`flex items-center gap-1 hover:text-rose-600 transition-colors cursor-pointer ${isLiked ? "text-rose-600 font-semibold" : ""}`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-rose-500" : ""}`} />
              <span>{likeCount}</span>
            </button>
            <div className="flex items-center gap-1 hover:text-green-600 transition-colors cursor-pointer">
              <Repeat className="w-4 h-4" />
              <span>{Math.floor(likeCount * 0.25)}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" />
              <span>{Math.floor(likeCount * 0.1)}</span>
            </div>
            <div className="text-[10px] font-mono bg-slate-100 px-1.5 py-0.5 rounded-sm">
              {(likeCount * 45).toLocaleString()} Views
            </div>
          </div>

          {/* Copy Bar */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
            {selectedCaptionText.length > 280 && (
              <div id="tw-char-limit-warn" className="mr-auto flex items-center gap-1 text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-100">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>Exceeds standard 280 X limit ({selectedCaptionText.length} chars)</span>
              </div>
            )}
            <button
              onClick={handleCopyCaption}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              {copiedCaption ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Caption</span>
                </>
              )}
            </button>
            <button
              onClick={handleCopyAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              {copiedAll ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied All</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-300" />
                  <span>Copy All</span>
                </>
              )}
            </button>
          </div>
        </div>
      );

    case "facebook":
      return (
        <div id="mockup-facebook" className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow">
          {/* Blue top bar style accent */}
          <div className="h-1 bg-[#1877F2]"></div>
          
          {/* Header */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img 
                src={config.avatarPlaceholder} 
                alt="Facebook Avatar" 
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full border border-slate-200 object-cover" 
              />
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-tight">
                  {config.handlePlaceholder}
                </h4>
                <div className="flex items-center gap-1.5 text-slate-550 text-xs mt-0.5">
                  <span>Just now</span>
                  <span>•</span>
                  <Globe className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>

          {/* Copy */}
          <div className="px-4 pb-3">
            <div className="text-slate-900 text-[14px] whitespace-pre-wrap leading-relaxed select-text">
              {selectedCaptionText}
            </div>

            {post.hashtags.length > 0 && (
              <div id="facebook-hashtags" className="mt-2.5 flex flex-wrap gap-1 text-[13px] text-[#1877F2] font-semibold">
                {post.hashtags.map((tag) => (
                  <span key={tag} className="hover:underline cursor-pointer">{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Image visual */}
          {renderMockupImage()}

          {/* FB Interactivity count */}
          <div className="px-4 py-2.5 flex justify-between items-center text-xs text-slate-500 border-b border-slate-100">
            <div className="flex items-center gap-1.5 flex-row">
              <span className="w-4.5 h-4.5 rounded-full bg-[#1877F2] text-white flex items-center justify-center text-[9px] font-bold">👍</span>
              <span>{likeCount} Likes</span>
            </div>
            <div>
              <span>{Math.floor(likeCount * 0.1)} Comments • {Math.floor(likeCount * 0.05)} Shares</span>
            </div>
          </div>

          {/* Interactive panel buttons */}
          <div className="px-4 py-1.5 flex justify-between text-slate-600 font-semibold text-xs bg-slate-50/30">
            <button 
              onClick={handleLikeToggle}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer ${
                isLiked ? "text-[#1877F2]" : ""
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Like</span>
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-slate-100 transition-colors">
              <MessageCircle className="w-4 h-4" />
              <span>Comment</span>
            </button>
            <button 
              onClick={handleShareToggle}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>{isShared ? "Shared!" : "Share"}</span>
            </button>
          </div>

          {/* FB Copy buttons */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              onClick={handleCopyCaption}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              {copiedCaption ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Caption</span>
                </>
              )}
            </button>
            <button
              onClick={handleCopyAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              {copiedAll ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied All</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-300" />
                  <span>Copy All</span>
                </>
              )}
            </button>
          </div>
        </div>
      );

    case "tiktok":
      return (
        <div id="mockup-tiktok" className="bg-neutral-950 text-white border border-neutral-800 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow relative">
          
          {/* Main vertical content area */}
          <div className="relative aspect-[9/16] max-h-[580px] bg-neutral-900 flex items-center justify-center overflow-hidden">
            {uploadedImagePreviewUrl ? (
              <img 
                src={uploadedImagePreviewUrl} 
                alt="TikTok content" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div id="tiktok-bg-gradient" className="absolute inset-0 bg-gradient-to-b from-neutral-900 via-rose-950 to-neutral-900 p-6 flex flex-col justify-end">
                <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                  <div className="text-center p-4">
                    <Video className="w-12 h-12 mx-auto text-pink-500 animate-bounce mb-3" />
                    <p className="text-xs font-semibold text-slate-300">Suggested Video Content / Slides</p>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">{post.visualTips.detectedVibe}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Platform overlays */}
            <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent p-4 flex justify-center gap-6 text-xs font-semibold">
              <span className="opacity-60 text-white">Following</span>
              <span className="border-b-2 border-white pb-1 text-white">For You</span>
            </div>

            {/* Right sidebar action controls */}
            <div className="absolute right-3.5 bottom-24 flex flex-col items-center gap-4 z-10 text-white">
              {/* Creator Avatar with anchor plus sign */}
              <div className="relative mb-2">
                <img 
                  src={config.avatarPlaceholder} 
                  alt="Creator" 
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full border-2 border-white object-cover" 
                />
                <span className="absolute -bottom-1 left-3.5 w-3.5 h-3.5 rounded-full bg-pink-500 border border-white flex items-center justify-center text-[10px] font-bold">+</span>
              </div>

              {/* Like action */}
              <button 
                onClick={handleLikeToggle}
                className="flex flex-col items-center gap-0.5 cursor-pointer select-none"
              >
                <div className={`p-2 rounded-full ${isLiked ? "bg-rose-500/20" : "bg-black/30"}`}>
                  <Heart className={`w-5.5 h-5.5 ${isLiked ? "fill-rose-500 text-rose-500" : "text-white"}`} />
                </div>
                <span className="text-[10px] font-semibold">
                  {(isLiked ? likeCount + 100 : likeCount).toLocaleString()}
                </span>
              </button>

              {/* Comments count */}
              <div className="flex flex-col items-center gap-0.5 select-none">
                <div className="p-2 bg-black/30 rounded-full">
                  <MessageCircle className="w-5.5 h-5.5 text-white" />
                </div>
                <span className="text-[10px] font-semibold">{Math.floor(likeCount * 0.1)}</span>
              </div>

              {/* Bookmark */}
              <div className="flex flex-col items-center gap-0.5 select-none">
                <div className="p-2 bg-black/30 rounded-full">
                  <Bookmark className="w-5.5 h-5.5 text-white" />
                </div>
                <span className="text-[10px] font-semibold">{Math.floor(likeCount * 0.35)}</span>
              </div>

              {/* Share */}
              <div className="flex flex-col items-center gap-0.5 select-none">
                <div className="p-2 bg-black/30 rounded-full">
                  <Share2 className="w-5.5 h-5.5 text-white" />
                </div>
                <span className="text-[10px] font-semibold">Share</span>
              </div>
            </div>

            {/* Bottom caption details overlay */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-12 text-white">
              <h4 className="font-bold text-sm">
                {config.handlePlaceholder}
              </h4>
              <p className="text-xs mt-1 text-slate-100 line-clamp-3 select-text leading-relaxed whitespace-pre-wrap">
                {selectedCaptionText}
              </p>
              
              {post.hashtags.length > 0 && (
                <div id="tiktok-tags" className="flex flex-wrap gap-1 mt-1.5 text-xs text-indigo-300 font-semibold">
                  {post.hashtags.map((tag) => (
                    <span key={tag} className="hover:underline cursor-pointer">{tag}</span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 mt-3 select-none text-[10px] text-slate-400">
                <div className="p-1 bg-white/10 rounded-full animate-spin">💿</div>
                <span className="truncate">Original Audio - SocialPost Trend Maker</span>
              </div>
            </div>
          </div>

          {/* Tips and Copy panel */}
          <div className="p-3 bg-neutral-900 border-t border-neutral-800 space-y-2 text-xs">
            {post.visualTips.overlaySuggestion && (
              <div className="bg-neutral-800/50 p-2 rounded border border-neutral-800 text-neutral-300 flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-pink-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block">Visual overlays hint:</span>
                  <p className="opacity-90">{post.visualTips.overlaySuggestion}</p>
                </div>
              </div>
            )}
            
            <div className="flex justify-end gap-2 pt-1 border-t border-neutral-800">
              <button
                onClick={handleCopyCaption}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-neutral-800 hover:bg-neutral-750 rounded-lg transition-colors cursor-pointer"
              >
                {copiedCaption ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy Caption</span>
                  </>
                )}
              </button>
              <button
                onClick={handleCopyAll}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-900 bg-teal-400 hover:bg-teal-300 rounded-lg transition-colors cursor-pointer"
              >
                {copiedAll ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied All</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-neutral-850" />
                    <span>Copy Post + Tags</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
}
