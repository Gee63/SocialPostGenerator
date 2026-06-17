import React, { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";

interface ImageUploaderProps {
  onImageSelected: (image: { mimeType: string; data: string } | null, previewUrl: string | null) => void;
}

export default function ImageUploader({ onImageSelected }: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (PNG, JPG, JPEG, WEBP).");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Get exact Base64 string from data URL
      const base64Data = result.split(",")[1];
      onImageSelected(
        {
          mimeType: file.type,
          data: base64Data,
        },
        previewUrl
      );
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const removeImage = () => {
    setPreview(null);
    onImageSelected(null, null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div id="image-uploader-container" className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">
        Optional Base Image / Graphic Asset
      </label>
      
      {!preview ? (
        <div
          id="drop-zone"
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative group flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all duration-300 ${
            dragActive
              ? "border-indigo-500 bg-indigo-50/50"
              : "border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            id="image-file-input"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <div className="p-3 bg-white rounded-xl shadow-xs border border-slate-100 group-hover:scale-110 transition-transform duration-300 text-slate-500 group-hover:text-indigo-600">
            <Upload className="w-6 h-6" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-700 text-center">
            Drag & drop your visual, or <span className="text-indigo-600">browse files</span>
          </p>
          <p className="mt-1 text-xs text-slate-400 text-center">
            Supports JPEG, PNG, WEBP (Max 10MB). Gemini will analyze the elements!
          </p>
        </div>
      ) : (
        <div id="image-preview-container" className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100/50 group h-48 md:h-56">
          <img
            src={preview}
            alt="Upload preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2">
            <button
              id="change-image-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-white text-slate-800 text-xs font-semibold rounded-lg shadow-sm hover:bg-slate-50 transition-colors"
            >
              Change Image
            </button>
            <button
              id="remove-image-btn"
              type="button"
              onClick={removeImage}
              className="p-1.5 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors shadow-sm"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            id="image-file-input-replaced"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>
      )}
    </div>
  );
}
