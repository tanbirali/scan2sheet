"use client";
import React, { useState } from "react";
import Tesseract from "tesseract.js";
import { submitToSheet } from "./actions/sheet";
import {
  Trash2,
  Camera,
  Send,
  Loader2,
  Image as ImageIcon,
  AlertCircle,
  Sparkles,
} from "lucide-react";

interface DataRow {
  tempId: number;
  id: string;
  name: string;
  episodeId: string;
  fileName: string;
  isDuplicate?: boolean;
}

export default function Home() {
  const [dataRows, setDataRows] = useState<DataRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setLoading(true);
    setStatus("Analyzing...");

    for (const file of files) {
      try {
        const { data } = await Tesseract.recognize(file, "eng");

        // 1. Clean the text: Remove noise like "START TREATMENT" and common OCR artifacts
        // We also remove "Patient detail" since it's the header in your screenshot
        const cleanText = data.text
          .replace(/START TREATMENT/gi, "")
          .replace(/Patient detail/gi, "")
          .trim();

        // 2. Optimized Regex Matches
        // Name: Looks for the first text block before "Patient Id"
        const nameMatch = cleanText.match(/^([\w\s]+?)\nPatient/i);

        // Patient ID: Looks for the number after "Patient Id"
        const pIdMatch = cleanText.match(/Patient\s*Id\s*(\d+)/i);

        // Episode ID: Looks for the number after "Episode Id"
        const eIdMatch = cleanText.match(/Episode\s*Id\s*(\d+)/i);

        // 3. Logic to handle "Not Found" or "Button Text" leakage
        let detectedName = nameMatch ? nameMatch[1].trim() : "";

        // Final guard: If OCR still caught "Patient detail" or remains empty
        if (detectedName.toLowerCase().includes("detail")) detectedName = "";

        const newRow: DataRow = {
          tempId: Math.random(),
          id: pIdMatch ? pIdMatch[1] : "",
          name: detectedName || "Manual Entry Needed",
          episodeId: eIdMatch ? eIdMatch[1] : pIdMatch ? pIdMatch[1] : "", // Use Patient ID as fallback if they match
          fileName: file.name,
        };

        setDataRows((prev) => {
          // Check if this ID already exists in the current upload list
          const exists = prev.some(
            (r) => r.id === newRow.id && newRow.id !== "",
          );
          return [{ ...newRow, isDuplicate: exists }, ...prev];
        });
      } catch (err) {
        console.error("OCR Error:", err);
      }
    }
    setLoading(false);
    setStatus("");
  };

  const updateRow = (tempId: number, field: keyof DataRow, value: string) => {
    setDataRows((prev) =>
      prev.map((row) =>
        row.tempId === tempId ? { ...row, [field]: value } : row,
      ),
    );
  };

  const removeRow = (tempId: number) => {
    setDataRows((prev) => prev.filter((row) => row.tempId !== tempId));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setStatus("Uploading...");
    const result = await submitToSheet(dataRows);

    if (result.success) {
      setStatus("Saved Successfully!");
      setTimeout(() => {
        setDataRows([]);
        setStatus("");
      }, 2000);
    } else {
      alert("Error: " + result.error);
      setStatus("Error occurred");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-32">
      {/* Premium Header */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-emerald-100 px-6 py-5 z-20 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2">
            <Sparkles className="text-emerald-500 w-6 h-6" />
            Scan<span className="text-emerald-600">Sheet</span>
          </h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            Automation Studio
          </p>
        </div>
        {status && (
          <div className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold animate-pulse border border-emerald-100">
            {status}
          </div>
        )}
      </header>

      <main className="p-5 max-w-lg mx-auto space-y-6">
        {/* Eye-Catching Upload Zone */}
        {!dataRows.length && !loading && (
          <div className="group relative mt-10">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative flex flex-col items-center justify-center py-16 px-6 text-center border-2 border-dashed rounded-3xl bg-white border-slate-200">
              <div className="bg-emerald-50 p-5 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                <Camera className="w-10 h-10 text-emerald-600" />
              </div>
              <h3 className="text-slate-800 font-bold text-lg">
                Capture Patient Detail
              </h3>
              <p className="text-slate-500 text-sm mb-8">
                Upload multiple screenshots to automate
              </p>

              <label className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold shadow-xl shadow-slate-200 active:scale-95 transition-all cursor-pointer hover:bg-emerald-600">
                Start Scanning
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        )}

        {/* Loading Spinner */}
        {loading && dataRows.length === 0 && (
          <div className="flex flex-col items-center py-20 text-slate-400">
            <Loader2 className="animate-spin text-emerald-500 w-12 h-12 mb-4" />
            <p className="font-medium">AI is reading your files...</p>
          </div>
        )}

        {/* Result Cards */}
        <div className="space-y-5">
          {dataRows.map((row) => (
            <div
              key={row.tempId}
              className={`group bg-white p-5 rounded-2xl shadow-sm border-2 transition-all ${
                row.isDuplicate
                  ? "border-amber-200 bg-amber-50/30"
                  : "border-white hover:border-emerald-100 shadow-slate-200/50"
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md truncate max-w-[200px]">
                  <ImageIcon size={12} /> {row.fileName}
                </div>
                <button
                  onClick={() => removeRow(row.tempId)}
                  className="text-slate-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {row.isDuplicate && (
                <div className="flex items-center gap-2 text-amber-600 text-[10px] font-black uppercase mb-3">
                  <AlertCircle size={14} /> Duplicate ID detected in list
                </div>
              )}

              <div className="grid grid-cols-1 gap-4">
                <div className="relative">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                    Patient Name
                  </label>
                  <input
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-800 font-semibold focus:ring-2 focus:ring-emerald-500 outline-none mt-1 transition-all"
                    value={row.name}
                    onChange={(e) =>
                      updateRow(row.tempId, "name", e.target.value)
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                      Patient ID
                    </label>
                    <input
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-800 font-mono text-sm focus:ring-2 focus:ring-emerald-500 outline-none mt-1"
                      value={row.id}
                      onChange={(e) =>
                        updateRow(row.tempId, "id", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                      Episode ID
                    </label>
                    <input
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-800 font-mono text-sm focus:ring-2 focus:ring-emerald-500 outline-none mt-1"
                      value={row.episodeId}
                      onChange={(e) =>
                        updateRow(row.tempId, "episodeId", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* High-Contrast Floating Action Bar */}
      {dataRows.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/90 backdrop-blur-lg border-t border-slate-100 flex gap-4 items-center z-30 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
          <label className="flex-1 bg-white border-2 border-slate-200 text-slate-700 py-4 rounded-2xl font-bold text-center active:scale-95 transition-all text-sm shadow-sm cursor-pointer">
            Add
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-[2.5] bg-emerald-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-emerald-200 active:scale-95 transition-all disabled:opacity-50 text-sm"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Send size={18} />
            )}
            Submit {dataRows.length}{" "}
            {dataRows.length === 1 ? "Record" : "Records"}
          </button>
        </div>
      )}
    </div>
  );
}
