'use client';

import React, { useState } from 'react';
import { Camera, Upload, Edit3, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import { NutritionScanResult } from '@/types/svastha';

interface NutritionScannerProps {
  onApplyToNutrition: (scan: NutritionScanResult) => void;
}

export function NutritionScanner({ onApplyToNutrition }: NutritionScannerProps) {
  const { state } = useSvastha();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [manualMode, setManualMode] = useState(false);
  const [result, setResult] = useState<NutritionScanResult | null>(null);

  // Editable form fields (either from AI extraction or manual fallback)
  const [productName, setProductName] = useState('');
  const [servingSize, setServingSize] = useState('');
  const [calories, setCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatsG, setFatsG] = useState('');
  const [sugarG, setSugarG] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [allergensText, setAllergensText] = useState('');

  const populateFields = (scan: NutritionScanResult) => {
    setProductName(scan.productName ?? '');
    setServingSize(scan.servingSize ?? '');
    setCalories(scan.calories !== null ? String(scan.calories) : '');
    setProteinG(scan.proteinG !== null ? String(scan.proteinG) : '');
    setCarbsG(scan.carbsG !== null ? String(scan.carbsG) : '');
    setFatsG(scan.fatsG !== null ? String(scan.fatsG) : '');
    setSugarG(scan.sugarG !== null ? String(scan.sugarG) : '');
    setIngredientsText(scan.ingredients.join(', '));
    setAllergensText(scan.allergens.join(', '));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setPreviewUrl(dataUrl);
      setResult(null);
      setStatusMessage(null);
      setLoading(true);
      try {
        const res = await fetch('/api/nutrition-scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType: file.type || 'image/jpeg',
            profileGoal: state.profile?.wellnessGoal,
          }),
        });
        const data = (await res.json()) as {
          aiConfigured?: boolean;
          requiresManualEntry?: boolean;
          message?: string;
          result?: NutritionScanResult;
        };

        if (data.result) {
          setResult(data.result);
          populateFields(data.result);
          setManualMode(false);
          setStatusMessage(
            'Extracted visible label values. Review and correct any field below if needed.'
          );
        } else {
          setManualMode(true);
          setStatusMessage(
            data.message ||
              'Multimodal image analysis is unavailable. Enter visible label details below.'
          );
        }
      } catch {
        setManualMode(true);
        setStatusMessage(
          'Could not reach label analysis service. Use manual entry below.'
        );
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeManualOrEdited = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const manualScan = {
        productName: productName.trim() || null,
        servingSize: servingSize.trim() || null,
        calories: calories.trim() ? parseFloat(calories) : null,
        proteinG: proteinG.trim() ? parseFloat(proteinG) : null,
        carbsG: carbsG.trim() ? parseFloat(carbsG) : null,
        fatsG: fatsG.trim() ? parseFloat(fatsG) : null,
        sugarG: sugarG.trim() ? parseFloat(sugarG) : null,
        ingredients: ingredientsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        allergens: allergensText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch('/api/nutrition-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          manualScan,
          profileGoal: state.profile?.wellnessGoal,
        }),
      });
      const data = (await res.json()) as { result?: NutritionScanResult };
      if (data.result) {
        setResult(data.result);
        setStatusMessage('Label summary updated from your confirmed values.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[#C9AD89]/45 bg-[#FAF8F4] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8C7A5B]">
            <Sparkles className="h-3.5 w-3.5" />
            Nutrition Label Scanner
          </span>
          <h3 className="mt-0.5 text-base font-semibold text-[#172D33]">
            Capture or Upload a Food Label
          </h3>
          <p className="text-xs text-[#34464A]">
            Extracts only values visibly printed on the label—never invents missing figures.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setManualMode((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#172D33]/18 px-3 py-1.5 text-xs font-semibold text-[#172D33] hover:bg-[#172D33]/5 transition"
        >
          <Edit3 className="h-3.5 w-3.5" />
          {manualMode ? 'Hide Label Fields' : 'Manual Entry / Edit'}
        </button>
      </div>

      {/* Camera & Upload Triggers */}
      <div className="flex flex-wrap gap-2.5">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#172D33] px-4 py-2 text-xs font-semibold text-[#EAE5DC] hover:bg-[#224149] transition">
          <Camera className="h-3.5 w-3.5" />
          Capture with Camera
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#172D33]/25 bg-white px-4 py-2 text-xs font-semibold text-[#172D33] hover:bg-[#EAE5DC]/40 transition">
          <Upload className="h-3.5 w-3.5" />
          Upload Label Image
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {previewUrl && (
        <div className="flex flex-col sm:flex-row gap-4 items-start rounded-2xl border border-[#172D33]/10 bg-white/80 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Uploaded nutrition label preview"
            className="h-32 w-auto rounded-xl object-contain border border-[#172D33]/10"
          />
          <div className="text-xs text-[#34464A] space-y-1">
            <p className="font-semibold text-[#172D33]">Label Image Attached</p>
            {loading && <p>Inspecting visible label information...</p>}
            {statusMessage && <p>{statusMessage}</p>}
          </div>
        </div>
      )}

      {!previewUrl && statusMessage && (
        <div className="flex items-start gap-2 rounded-2xl border border-[#C9AD89]/50 bg-[#C9AD89]/15 px-3.5 py-2.5 text-xs text-[#172D33]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8C7A5B]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Editable / Manual Fallback Form */}
      {(manualMode || result) && (
        <form
          onSubmit={handleAnalyzeManualOrEdited}
          className="rounded-2xl border border-[#172D33]/10 bg-white/85 p-4 space-y-3"
        >
          <p className="text-xs font-semibold text-[#172D33]">
            Verify or Enter Visible Label Values (leave blank if not listed)
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="col-span-2">
              <label className="text-[11px] font-medium text-[#34464A]">
                Product Name
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Greek Yogurt"
                className="svastha-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div className="col-span-2">
              <label className="text-[11px] font-medium text-[#34464A]">
                Serving Size
              </label>
              <input
                type="text"
                value={servingSize}
                onChange={(e) => setServingSize(e.target.value)}
                placeholder="e.g. 150g cup"
                className="svastha-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#34464A]">Calories</label>
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="svastha-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#34464A]">Protein (g)</label>
              <input
                type="number"
                step="0.1"
                value={proteinG}
                onChange={(e) => setProteinG(e.target.value)}
                className="svastha-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#34464A]">Carbs (g)</label>
              <input
                type="number"
                step="0.1"
                value={carbsG}
                onChange={(e) => setCarbsG(e.target.value)}
                className="svastha-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#34464A]">Sugar (g)</label>
              <input
                type="number"
                step="0.1"
                value={sugarG}
                onChange={(e) => setSugarG(e.target.value)}
                className="svastha-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#34464A]">Fat (g)</label>
              <input
                type="number"
                step="0.1"
                value={fatsG}
                onChange={(e) => setFatsG(e.target.value)}
                className="svastha-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div className="col-span-2 sm:col-span-3">
              <label className="text-[11px] font-medium text-[#34464A]">
                Allergens (comma-separated)
              </label>
              <input
                type="text"
                value={allergensText}
                onChange={(e) => setAllergensText(e.target.value)}
                placeholder="e.g. Milk, Almonds, Soy"
                className="svastha-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div className="col-span-2 sm:col-span-4">
              <label className="text-[11px] font-medium text-[#34464A]">
                Ingredients (comma-separated)
              </label>
              <input
                type="text"
                value={ingredientsText}
                onChange={(e) => setIngredientsText(e.target.value)}
                placeholder="e.g. Pasteurized milk, live cultures"
                className="svastha-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-[#172D33] px-4 py-2 text-xs font-semibold text-[#EAE5DC] hover:bg-[#224149] transition"
            >
              {loading ? 'Evaluating...' : 'Analyze Label'}
            </button>
          </div>
        </form>
      )}

      {/* Readable Explanation Output */}
      {result?.explanation && (
        <div className="rounded-2xl border border-[#5E8E8D]/35 bg-[#EAE5DC]/55 p-4 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-sm text-[#172D33]">
              {result.productName || 'Scanned Food Label'}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#34464A]">
              {result.source === 'ai_vision' ? 'Multimodal Vision + Editable' : 'Confirmed Manual Entry'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-white/80 p-2.5">
              <strong className="text-[#172D33]">Nutritional Value:</strong>
              <p className="mt-0.5 text-[#34464A]">{result.explanation.nutritionalValue}</p>
            </div>
            <div className="rounded-xl bg-white/80 p-2.5">
              <strong className="text-[#2F5F5E]">Possible Benefits:</strong>
              <p className="mt-0.5 text-[#34464A]">{result.explanation.possibleBenefits}</p>
            </div>
            <div className="rounded-xl bg-white/80 p-2.5">
              <strong className="text-[#8E4D36]">Ingredients to Notice:</strong>
              <p className="mt-0.5 text-[#34464A]">{result.explanation.watchItems}</p>
            </div>
            <div className="rounded-xl bg-white/80 p-2.5">
              <strong className="text-[#87423D]">Allergens & Sensitivities:</strong>
              <p className="mt-0.5 text-[#34464A]">{result.explanation.allergenConcerns}</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#172D33] px-3 py-2 text-[#EAE5DC]">
            <strong>Goal Fit:</strong> {result.explanation.goalFit}
          </div>

          <button
            type="button"
            onClick={() => onApplyToNutrition(result)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#5E8E8D] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 transition"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Add Scanned Product to Nutrition Form
          </button>
        </div>
      )}
    </div>
  );
}
