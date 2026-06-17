import React, { useState, useEffect } from "react";
import { 
  Sparkles, Layers, Globe, History, Play, Trash2, Download, 
  Clock, LifeBuoy, AlertCircle, Check, Copy, Flame, Palette, RefreshCw,
  HelpCircle, Monitor, BookOpen, Heart, MessageCircle, BarChart3, Settings
} from "lucide-react";
import { 
  Platform, GeneratedPost, GenerationResponse, SavedPost, TONE_OPTIONS 
} from "./types";
import ImageUploader from "./components/ImageUploader";
import ToneSelector from "./components/ToneSelector";
import PlatformSelector from "./components/PlatformSelector";
import PlatformMockup from "./components/PlatformMockup";

// Interactive prompt template ideas to make the app fun to try immediately!
const EXAMPLE_TEMPLATES = [
  {
    title: "⌚ Premium Watch Drop",
    prompt: "Introducing our new 'Arctic Breeze' limited edition luxury watch. Made from recycled ocean plastics, waterproof up to 50m, minimalist and aesthetic watch face with silver chronos. Pre-orders open next Monday.",
    tone: "Professional",
    platforms: ["instagram", "linkedin", "twitter"] as Platform[]
  },
  {
    title: "🧁 Bakery Grand Opening",
    prompt: "Come taste heaven! Opening our second 'Sugar & Spiciness' boutique bakery this Saturday on 5th Avenue. First 50 customers receive a free gourmet pistachio croissant! Live music and local brewed coffee available.",
    tone: "Casual",
    platforms: ["instagram", "facebook", "tiktok"] as Platform[]
  },
  {
    title: "💻 SaaS Automation Release",
    prompt: "Unveiling 'AutoTask 2.0' - the zero-config workflow scheduler. Eliminate up to 14 hours of spreadsheet copy-paste work every week using smart semantic agents. Built for modern DevOps and agile managers.",
    tone: "Inspirational",
    platforms: ["linkedin", "twitter"] as Platform[]
  }
];

export default function App() {
  // Config state
  const [prompt, setPrompt] = useState("");
  const [selectedTone, setSelectedTone] = useState("Professional");
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(["instagram", "linkedin", "twitter"]);
  
  // Base64 file image state
  const [uploadedImage, setUploadedImage] = useState<{ mimeType: string; data: string } | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  // Loading & error
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Result state
  const [currentResult, setCurrentResult] = useState<GenerationResponse | null>(null);
  const [selectedMockupPlatform, setSelectedMockupPlatform] = useState<Platform | null>(null);
  
  // Store selected option index per platform to let user toggle different copy options ("Punchy Hook", "Storytelling" etc)
  const [selectedCaptionIndices, setSelectedCaptionIndices] = useState<Record<Platform, number>>({
    instagram: 0,
    linkedin: 0,
    twitter: 0,
    facebook: 0,
    tiktok: 0
  });

  // Local storage history
  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([]);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);

  // Credits & UI status indicators
  const [credits, setCredits] = useState(384);
  const [activeTab, setActiveTab2] = useState<"workspace" | "library">("workspace");

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("postcraft_saved_runs");
      if (stored) {
        setSavedPosts(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load local saved posts:", e);
    }
  }, []);

  // Save history helper
  const saveToHistory = (newResponse: GenerationResponse, currentPrompt: string, toneValue: string, imgUrl: string | null) => {
    const newSaved: SavedPost = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) + " - " + new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      prompt: currentPrompt,
      tone: toneValue,
      imagePreviewUrl: imgUrl || undefined,
      data: newResponse
    };

    const updated = [newSaved, ...savedPosts].slice(0, 15); // limit to 15
    setSavedPosts(updated);
    try {
      localStorage.setItem("postcraft_saved_runs", JSON.stringify(updated));
    } catch (e) {
      console.error("Saved to local storage failed (likely quota issue):", e);
    }
  };

  // Delete from history
  const deleteFromHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedPosts.filter(p => p.id !== id);
    setSavedPosts(updated);
    if (selectedHistoryId === id) {
      setSelectedHistoryId(null);
    }
    localStorage.setItem("postcraft_saved_runs", JSON.stringify(updated));
  };

  // Select historical run
  const applyHistoryRun = (run: SavedPost) => {
    setPrompt(run.prompt);
    setSelectedTone(run.tone);
    setCurrentResult(run.data);
    setSelectedHistoryId(run.id);

    // Filter available platforms from generation response
    const runPlatforms = run.data.posts.map(p => p.platform);
    setSelectedPlatforms(runPlatforms);
    
    if (runPlatforms.length > 0) {
      setSelectedMockupPlatform(runPlatforms[0]);
    }
    
    if (run.imagePreviewUrl) {
      setImagePreviewUrl(run.imagePreviewUrl);
      // Data base64 payload sits in server response but we can just preserve local URL representation
    } else {
      setUploadedImage(null);
      setImagePreviewUrl(null);
    }

    // Reset options
    const resetIndices = { instagram: 0, linkedin: 0, twitter: 0, facebook: 0, tiktok: 0 };
    setSelectedCaptionIndices(resetIndices);
    setActiveTab2("workspace");
  };

  // Trigger campaign prefill
  const handlePrefillTemplate = (tpl: typeof EXAMPLE_TEMPLATES[0]) => {
    setPrompt(tpl.prompt);
    setSelectedTone(tpl.tone);
    setSelectedPlatforms(tpl.platforms);
  };

  // API submit handler
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setGenerationError("Please enter a campaign topic description or prompt.");
      return;
    }
    if (selectedPlatforms.length === 0) {
      setGenerationError("Please select at least one social media channel to target.");
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const response = await fetch("/api/social-media/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          tone: selectedTone,
          platforms: selectedPlatforms,
          image: uploadedImage ? {
            mimeType: uploadedImage.mimeType,
            data: uploadedImage.data
          } : null
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${response.status}`);
      }

      const generatedData: GenerationResponse = await response.json();
      
      setCurrentResult(generatedData);
      
      // Auto select first generated platform
      if (generatedData.posts.length > 0) {
        setSelectedMockupPlatform(generatedData.posts[0].platform);
      }

      // Save to local storage
      saveToHistory(generatedData, prompt, selectedTone, imagePreviewUrl);
      
      // Decrease remaining mockup credits
      setCredits(prev => Math.max(prev - selectedPlatforms.length * 3, 5));
      setSelectedHistoryId(null);
      
      // Reset caption indexes togglers
      setSelectedCaptionIndices({
        instagram: 0,
        linkedin: 0,
        twitter: 0,
        facebook: 0,
        tiktok: 0
      });

    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "An issue occurred connecting to the Gemini engine.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Backup downloader option of selected result
  const downloadJSONBackup = () => {
    if (!currentResult) return;
    const fileData = JSON.stringify({
      campaign: prompt,
      tone: selectedTone,
      timestamp: new Date().toISOString(),
      generatedOutput: currentResult
    }, null, 2);
    const blob = new Blob([fileData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `social-captions-${selectedTone.toLowerCase()}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Dynamic variables for mockups
  const activePostData = currentResult?.posts.find(p => p.platform === selectedMockupPlatform);
  const activeCaptionIdx = selectedMockupPlatform ? selectedCaptionIndices[selectedMockupPlatform] : 0;
  const activeCaptionOption = activePostData?.captions[activeCaptionIdx];

  return (
    <div id="postcraft-root-app" className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased">
      
      {/* Top Professional Navigation Bar */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 shrink-0 shadow-xs z-20">
        <div className="flex items-center gap-3"></div>

        {/* Global tab Switch */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <button 
            onClick={() => setActiveTab2("workspace")}
            className={`py-5 transition-all outline-none cursor-pointer ${
              activeTab === "workspace" 
                ? "text-indigo-600 border-b-2 border-indigo-600 font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Studio Creator
          </button>
          <button 
            onClick={() => setActiveTab2("library")}
            className={`py-5 transition-all outline-none cursor-pointer ${
              activeTab === "library" 
                ? "text-indigo-600 border-b-2 border-indigo-600 font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Stored Runs Library ({savedPosts.length})
          </button>
        </nav>

        {/* User profile & interactive status widget */}
        <div className="flex items-center gap-3"></div>
      </header>

      {/* Main Workspace Frame container */}
      <main className="flex-1 flex flex-col lg:flex-row p-4 sm:p-6 gap-6 overflow-hidden max-w-7xl mx-auto w-full">
        
        {/* LEFT COLUMN: Input Control Interface */}
        <section id="builder-left-inputs" className="w-full lg:w-[460px] flex flex-col gap-4 shrink-0">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5 flex flex-col justify-between">
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500" />
                  <span>1. Configure Campaign</span>
                </h2>
                
                <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-500 animate-spin" />
                  Gemini Ultra Powered
                </span>
              </div>

              {/* Quick pre-fill template helper */}
              <div id="quick-templates" className="space-y-1.5 pt-1">
                <span className="text-xs font-bold text-slate-550 block">Quick Prefill Templates:</span>
                <div className="flex flex-wrap gap-1.5">
                  {EXAMPLE_TEMPLATES.map((tpl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handlePrefillTemplate(tpl)}
                      className="text-xs bg-slate-100 hover:bg-indigo-50 hover:text-indigo-900 transition-colors border border-slate-200 hover:border-indigo-200 px-2.5 py-1 rounded-lg text-slate-705 font-medium cursor-pointer"
                    >
                      {tpl.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Core Text Input Area */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label htmlFor="campaign-prompt" className="block text-xs font-bold text-slate-500 uppercase tracking-tight">
                    Topic focus / Campaign core copy details
                  </label>
                  <span className={`text-[11px] font-mono ${prompt.length > 300 ? "text-amber-600" : "text-slate-400"}`}>
                    {prompt.length} chars
                  </span>
                </div>
                
                <textarea
                  id="campaign-prompt"
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-inner placeholder-slate-400"
                  placeholder="Describe your product goal, campaign value prop, core message, or raw announcement ideas..."
                />
              </div>

              {/* Brand Tone Persona selection */}
              <ToneSelector 
                selectedTone={selectedTone} 
                onChange={setSelectedTone} 
              />

              {/* Target Channel Social selection */}
              <PlatformSelector 
                selectedPlatforms={selectedPlatforms} 
                onChange={setSelectedPlatforms} 
              />

              {/* Base image asset graphic uploader */}
              <ImageUploader 
                onImageSelected={(imgData, url) => {
                  setUploadedImage(imgData);
                  setImagePreviewUrl(url);
                }} 
              />
            </div>

            {/* Error messaging state if any occurs */}
            {generationError && (
              <div id="error-feedback" className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold text-rose-800">Configuration issue:</span>
                  <p className="text-rose-700 font-medium leading-normal mt-0.5">{generationError}</p>
                </div>
              </div>
            )}

            {/* Trigger Button */}
            <div className="pt-2 border-t border-slate-100">
              <button
                id="btn-generate-content"
                type="submit"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold py-3.5 px-4 rounded-xl shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-200" />
                    <span>Analyzing Image & Copy elements...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-indigo-200 shrink-0" />
                    <span>Generate Cross-Channel Posts</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick history Log list directly below input fields */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3 shrink-0">
            <h3 className="text-xs font-bold text-slate-450 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-slate-550" />
              <span>Recent Generations ({savedPosts.length})</span>
            </h3>

            {savedPosts.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                Your generated posts will show up here as a creative library backup automatically.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {savedPosts.map((saved) => (
                  <div
                    key={saved.id}
                    id={`history-item-${saved.id}`}
                    onClick={() => applyHistoryRun(saved)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all duration-200 flex items-start justify-between group ${
                      selectedHistoryId === saved.id
                        ? "border-slate-800 bg-slate-900 text-white shadow-xs"
                        : "border-slate-150 bg-slate-50/50 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="min-w-0 pr-2 flex-1">
                      <div className="flex items-center gap-1.5 flex-row">
                        <span className="text-[10px] font-mono opacity-80 shrink-0">
                          {saved.timestamp}
                        </span>
                        <span>•</span>
                        <span className="text-[10px] bg-indigo-105 text-indigo-805 font-bold uppercase rounded-sm px-1 shrink-0 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                          {saved.tone}
                        </span>
                      </div>
                      <p className="text-xs font-medium mt-1 select-none truncate leading-normal">
                        "{saved.prompt}"
                      </p>
                    </div>

                    <button
                      id={`btn-delete-history-${saved.id}`}
                      onClick={(e) => deleteFromHistory(saved.id, e)}
                      className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors shrink-0"
                      title="Delete saved item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Interactive Generated Suggestions Output */}
        <section id="builder-right-outputs" className="flex-1 flex flex-col gap-4 overflow-hidden min-w-0">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
            <div>
              <h2 className="text-xs uppercase tracking-wider text-slate-405 font-bold flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-indigo-500" />
                <span>2. Professional Previews & Copywriting</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Toggle platforms to observe pixel-perfect live mockups with character counts and tone options.
              </p>
            </div>

            {currentResult && (
              <button
                id="btn-download-json"
                onClick={downloadJSONBackup}
                className="self-start sm:self-auto text-xs font-semibold text-slate-705 bg-white hover:bg-slate-50 hover:text-indigo-650 transition-colors border border-slate-205 px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Campaign JSON</span>
              </button>
            )}
          </div>

          {/* If Loading state */}
          {isGenerating ? (
            <div id="ai-generating-skeleton" className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-indigo-600 animate-spin" />
                <Sparkles className="w-6 h-6 text-indigo-500 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="text-base font-bold text-slate-850">
                  Formulating Brand-Perfect Copy Options...
                </h3>
                <p className="text-xs text-slate-400">
                  Our advanced multi-channel model is currently auditing selected parameters, evaluating loaded graphics, and crafting platform-specific hashtags & captions.
                </p>
              </div>

              {/* Fake progress ticker visual details for high-fidelity feel */}
              <div className="w-full max-w-xs bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-indigo-600 h-full w-2/3 rounded-full animate-pulse" />
              </div>

              <div className="flex gap-4 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1">⏱️ Port 3000 Active</span>
                <span>•</span>
                <span className="flex items-center gap-1">🤖 Gemini Flash 3.5</span>
              </div>
            </div>
          ) : currentResult ? (
            <div id="generator-interactive-workspace" className="flex-1 flex flex-col md:flex-row gap-5 min-h-0 overflow-hidden">
              
              {/* Internal layout - Sub Navigation list to switch platform suggestion */}
              <div className="w-full md:w-56 shrink-0 flex flex-row md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
                {currentResult.posts.map((post) => {
                  const isSelected = selectedMockupPlatform === post.platform;
                  return (
                    <button
                      key={post.platform}
                      id={`btn-select-output-${post.platform}`}
                      type="button"
                      onClick={() => setSelectedMockupPlatform(post.platform)}
                      className={`flex-1 md:flex-none flex items-center gap-2.5 p-3 rounded-xl border text-left cursor-pointer transition-all shrink-0 md:shrink ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold shadow-xs"
                          : "border-slate-150 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-350"
                      }`}
                    >
                      <div className="p-1 rounded-md bg-white border border-slate-100 uppercase text-[10px] font-bold font-mono text-indigo-600">
                        {post.platform.substring(0, 2)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs capitalize truncate leading-normal">
                          {post.platform} Output
                        </span>
                        <span className="block text-[10px] text-slate-450 truncate">
                          {post.captions.length} style versions
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Platform detailed controls & actual mockup panel rendering */}
              <div className="flex-1 flex flex-col gap-4 min-h-0 overflow-y-auto">
                {activePostData ? (
                  <div className="space-y-4">
                    
                    {/* Caption Option Toggles - E.g. Punchy Hook, Micro-Blog, etc. */}
                    <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col gap-2 shadow-xs">
                      <div className="flex justify-between items-center bg-slate-50/50 p-2 rounded-lg border border-slate-100">
                        <span className="text-xs font-bold text-slate-550 flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Caption Copywriting Variations:</span>
                        </span>
                        
                        <span className="text-[11px] font-semibold text-slate-400 font-mono">
                          Option {activeCaptionIdx + 1} of {activePostData.captions.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                        {activePostData.captions.map((opt, idx) => {
                          const isActive = idx === activeCaptionIdx;
                          return (
                            <button
                              key={idx}
                              id={`caption-tab-${activePostData.platform}-${idx}`}
                              type="button"
                              onClick={() => {
                                const newMap = { ...selectedCaptionIndices };
                                newMap[activePostData.platform] = idx;
                                setSelectedCaptionIndices(newMap);
                              }}
                              className={`py-2 px-3 text-xs text-center font-bold rounded-lg border transition-all cursor-pointer ${
                                isActive
                                  ? "bg-slate-900 border-slate-950 text-white shadow-xs"
                                  : "bg-white border-slate-200 text-slate-650 hover:bg-slate-50 hover:border-slate-300"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Display warning if characters exceed limit for twitter */}
                      {activePostData.platform === "twitter" && (activeCaptionOption?.text.length || 0) > 280 && (
                        <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-700 text-[10px] rounded-lg flex items-start gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500 mt-0.5" />
                          <p className="font-medium leading-normal">
                            This specific text variation has {activeCaptionOption?.text.length} characters, which exceeds X / Twitter's 280-character standard. We recommend picking a tighter hook option or editing before posting.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Meta Tuning tip overview banner from Gemini */}
                    {currentResult.overallTuningIdea && (
                      <div id="general-tuning-card" className="bg-yellow-50/50 border border-yellow-105 rounded-xl p-3.5 flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div className="text-xs text-amber-850">
                          <span className="font-bold block">💡 Strategic Advice:</span>
                          <p className="leading-relaxed mt-0.5">{currentResult.overallTuningIdea}</p>
                        </div>
                      </div>
                    )}

                    {/* Custom Mockup Frame Render */}
                    {activeCaptionOption && (
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-450 uppercase tracking-wider block ml-1">
                          Platform Layout Mockup Preview
                        </span>
                        
                        <PlatformMockup
                          post={activePostData}
                          selectedCaptionText={activeCaptionOption.text}
                          uploadedImagePreviewUrl={imagePreviewUrl}
                          topicPrompt={prompt}
                        />
                      </div>
                    )}

                  </div>
                ) : (
                  <p className="text-slate-400 text-xs italic">
                    Select a social media channel tab on the left to review captions.
                  </p>
                )}
              </div>

            </div>
          ) : (
            /* Standby State */
            <div id="workspace-standby" className="flex-1 bg-white border border-slate-200 rounded-2xl p-8 flex flex-col justify-center items-center text-center space-y-6">
              
              <div className="w-14 h-14 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                <Monitor className="w-7 h-7" />
              </div>

              <div className="max-w-md space-y-2">
                <h3 className="text-base font-bold text-slate-850">
                  Ready to Craft Your Post Campaign
                </h3>
                <p className="text-xs text-slate-450 leading-relaxed">
                  Enter your topic, choose your target platforms, select a voice tone, and optionally drop in your background logo image asset. Gemini will draft optimized captions aligned instantly.
                </p>
              </div>

              {/* Show dummy guide list steps to make app intuitive */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-lg text-left pt-2">
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl text-xs space-y-1">
                  <div className="w-5 h-5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-full flex items-center justify-center">1</div>
                  <span className="font-bold text-slate-700 block mt-1">Cross-Platform Tone</span>
                  <p className="text-slate-500 leading-normal">Ensures standard professional language alignment.</p>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl text-xs space-y-1">
                  <div className="w-5 h-5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-full flex items-center justify-center">2</div>
                  <span className="font-bold text-slate-700 block mt-1">Hashtag Extraction</span>
                  <p className="text-slate-500 leading-normal">Picks relevant tags without crowded overload.</p>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl text-xs space-y-1">
                  <div className="w-5 h-5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-full flex items-center justify-center">3</div>
                  <span className="font-bold text-slate-700 block mt-1">Interactive Mockups</span>
                  <p className="text-slate-500 leading-normal">Review exactly how the post scales before copying.</p>
                </div>
              </div>

              {/* Historical run restoration hint if present */}
              {savedPosts.length > 0 && (
                <div className="pt-4 border-t border-slate-100 w-full max-w-sm">
                  <p className="text-xs text-slate-500">
                    Or quickly restore one of your <span className="font-bold text-indigo-600">{savedPosts.length} saved campaign runs</span> from the library using the history widget below the inputs.
                  </p>
                </div>
              )}
            </div>
          )}

        </section>

      </main>

      {/* Library/Stored runs dedicated tab mode presentation view for library tab */}
      {activeTab === "library" && (
        <div id="library-modal-overlay" className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-slate-150 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Campaign Storage Library</h3>
                <p className="text-xs text-slate-500 mt-0.5">Restore any generation instantly or delete redundant backups</p>
              </div>
              <button 
                onClick={() => setActiveTab2("workspace")}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Close Library Archive
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3.5 flex-1">
              {savedPosts.length === 0 ? (
                <div className="text-center py-10 space-y-2">
                  <History className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm text-slate-600 font-medium">No saved campaign runs in your library yet</p>
                  <p className="text-xs text-slate-400">Generations appear here automatically once requested.</p>
                </div>
              ) : (
                savedPosts.map((run) => (
                  <div 
                    key={run.id}
                    onClick={() => applyHistoryRun(run)}
                    className="p-4 rounded-xl border border-slate-200 hover:border-indigo-400 cursor-pointer bg-slate-50 hover:bg-white transition-all flex justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap text-xs text-slate-550">
                        <span className="font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-bold">
                          {run.timestamp}
                        </span>
                        <span className="bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-bold">
                          Tone: {run.tone}
                        </span>
                        <span>•</span>
                        <span className="font-medium text-slate-500">
                          {run.data.posts.length} platforms configured
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-805 leading-relaxed truncate">
                        "{run.prompt}"
                      </p>
                      
                      <div className="flex gap-1 pt-1.5">
                        {run.data.posts.map(p => (
                          <span key={p.platform} className="text-[10px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded capitalize font-medium">
                            {p.platform}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col justify-between items-end">
                      <button
                        onClick={(e) => deleteFromHistory(run.id, e)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 rounded-lg text-rose-600 transition-colors cursor-pointer"
                        title="Delete run record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-bold text-indigo-600 group-hover:underline">Restore ↗</span>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-400 text-center rounded-b-2xl">
              Saved locally. Your post templates will remain secure inside this browser cache.
            </div>
          </div>
        </div>
      )}

      {/* Status Bar / Footer */}
      <footer className="h-12 bg-white border-t border-slate-200 flex items-center justify-between px-4 sm:px-8 shrink-0 text-slate-400 z-10 text-xs">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest">
              Gemini Engine Live
            </span>
          </div>
          <span className="hidden sm:inline-block text-[10px] font-bold text-slate-450 uppercase tracking-widest border-s border-slate-200 ps-6">
            {credits}/500 Credits Remaining
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-mono font-semibold">v2.5.0-stable</span>
          <a
            href="https://ai.studio/build"
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 text-slate-405 hover:text-slate-605 transition-colors flex items-center gap-1 font-bold text-[10px] uppercase tracking-wider"
          >
            <span>Documentation</span>
            <span>↗</span>
          </a>
        </div>
      </footer>

    </div>
  );
}
