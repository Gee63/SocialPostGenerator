import { TONE_OPTIONS, ToneOption } from "../types";

interface ToneSelectorProps {
  selectedTone: string;
  onChange: (tone: string) => void;
}

export default function ToneSelector({ selectedTone, onChange }: ToneSelectorProps) {
  return (
    <div id="tone-selector" className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">
        Copywriting Tone & Brand Persona Focus
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {TONE_OPTIONS.map((tone: ToneOption) => {
          const isSelected = selectedTone === tone.value;
          return (
            <button
              key={tone.value}
              id={`tone-option-${tone.value.toLowerCase()}`}
              type="button"
              onClick={() => onChange(tone.value)}
              className={`flex flex-col text-left p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-indigo-600 bg-indigo-50/50 shadow-xs ring-2 ring-indigo-500/20"
                  : "border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg" role="img" aria-label={tone.label}>
                  {tone.emoji}
                </span>
                <span className={`text-sm font-semibold ${isSelected ? "text-indigo-900" : "text-slate-850"}`}>
                  {tone.label}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 leading-tight">
                {tone.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
