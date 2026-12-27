"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { api, errorMessage } from "@/lib/api";
import {
  ALLERGY_OPTIONS,
  BARRIER_HEALTH,
  CLIMATES,
  MAX_NAME_CHARS,
  SKIN_GOALS,
  SKIN_SHADES,
  SKIN_TYPES,
  type SkinProfile,
} from "@/lib/skinProfile";
import { Check, ArrowRight, ChevronRight, Droplets, Sun, AlertTriangle, Target, ShieldAlert, Cloud } from "lucide-react";

export default function WizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [skinType, setSkinType] = useState<SkinProfile["skin_type"]>("Combo");
  const [skinShade, setSkinShade] = useState<SkinProfile["skin_shade"]>("Medium");
  const [skinGoals, setSkinGoals] = useState<SkinProfile["skin_goals"]>([]);
  const [barrierHealth, setBarrierHealth] = useState<SkinProfile["barrier_health"]>("Normal");
  const [climate, setClimate] = useState<SkinProfile["climate"]>("Moderate");
  const [selectedAllergies, setSelectedAllergies] = useState<SkinProfile["allergies"]>([]);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Start from the saved profile so editing one answer does not reset the rest.
  useEffect(() => {
    api<{ profile: SkinProfile | null; accountName: string }>("/api/profile")
      .then(({ profile, accountName }) => {
        setReady(true);
        setName(profile?.name ?? accountName);
        if (!profile) return;
        setSkinType(profile.skin_type);
        setSkinShade(profile.skin_shade);
        setSkinGoals(profile.skin_goals);
        setBarrierHealth(profile.barrier_health);
        setClimate(profile.climate);
        setSelectedAllergies(profile.allergies);
      })
      .catch((err) => setErrorMsg(errorMessage(err)));
  }, []);

  const toggleAllergy = (allergy: SkinProfile["allergies"][number]) => {
    if (selectedAllergies.includes(allergy)) {
      setSelectedAllergies(selectedAllergies.filter((item) => item !== allergy));
    } else {
      setSelectedAllergies([...selectedAllergies, allergy]);
    }
  };

  const toggleGoal = (goal: SkinProfile["skin_goals"][number]) => {
    if (skinGoals.includes(goal)) {
      setSkinGoals(skinGoals.filter((item) => item !== goal));
    } else {
      setSkinGoals([...skinGoals, goal]);
    }
  };

  const handleFinishWizard = async () => {
    setLoading(true);
    setErrorMsg(null);

    const profile: SkinProfile = {
      name: name.trim() || "Derma User",
      skin_type: skinType,
      skin_shade: skinShade,
      skin_goals: skinGoals,
      barrier_health: barrierHealth,
      climate,
      allergies: selectedAllergies,
    };

    try {
      await api("/api/profile", "PUT", profile);
      router.push("/home");
    } catch (err) {
      setErrorMsg(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primaryBG text-primaryText flex flex-col justify-between p-6">
      <header className="max-w-4xl mx-auto w-full flex items-center justify-between py-6">
        <div className="flex items-center gap-3">
          <Image 
            src="/logo.png" 
            alt="DermaAI Logo" 
            width={36} 
            height={36} 
            className="h-9 w-auto object-contain" 
          />
          <span className="font-editorial text-2xl font-bold tracking-tight text-primaryText hidden sm:inline">
            DermaAI Profile Setup
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primaryText/70">
          <span>Step {step} of 6</span>
          <div className="flex gap-1.5 ml-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === step
                    ? "w-8 bg-accent"
                    : i < step
                    ? "w-4 bg-primaryText/40"
                    : "w-4 bg-surfaceBorder"
                }`}
              />
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-2xl w-full mx-auto my-auto py-8">
        <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-8 md:p-10 shadow-derma-lg">
          {errorMsg && (
            <div role="alert" className="mb-6 p-4 rounded-xl bg-red-100/80 border border-red-200 text-red-800 text-xs flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}
          
          {!ready && !errorMsg && <p className="text-sm text-primaryText/70">Loading your profile...</p>}

          {/* STEP 1: SKIN TYPE */}
          {ready && step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <span className="text-xs uppercase tracking-widest text-primaryText/70 font-semibold flex items-center gap-1.5 mb-2">
                  <Droplets className="w-3.5 h-3.5 text-accent" />
                  Base Dermatology Profile
                </span>
                <h1 className="font-editorial text-3xl md:text-4xl font-light text-primaryText mb-2">
                  What is your primary Skin Type?
                </h1>
                <p className="text-sm text-primaryText/70 font-light">
                  Select the description that best reflects your natural oil production.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-primaryText/80">
                  Your Preferred Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={MAX_NAME_CHARS}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 rounded-xl bg-surface border border-surfaceBorder text-primaryText placeholder-primaryText/40 focus:outline-none focus:border-accent text-sm mb-4"
                />
              </div>

              <div className="grid grid-cols-1 gap-3">
                {SKIN_TYPES.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setSkinType(type.id)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      skinType === type.id
                        ? "bg-accent/20 border-accent shadow-sm"
                        : "bg-surface border-surfaceBorder/60 hover:bg-surface/80"
                    }`}
                  >
                    <div>
                      <h4 className="font-editorial text-lg font-medium text-primaryText">
                        {type.title}
                      </h4>
                      <p className="text-xs text-primaryText/70 font-light mt-0.5">
                        {type.desc}
                      </p>
                    </div>
                    {skinType === type.id && (
                      <div className="w-6 h-6 rounded-full bg-accent text-primaryText flex items-center justify-center flex-shrink-0">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-8 py-3.5 rounded-full bg-accent hover:bg-accentHover text-primaryText font-medium text-sm transition-all shadow-derma flex items-center gap-2"
                >
                  <span>Next: Skin Shade</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: SKIN SHADE */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <span className="text-xs uppercase tracking-widest text-primaryText/70 font-semibold flex items-center gap-1.5 mb-2">
                  <Sun className="w-3.5 h-3.5 text-accent" />
                  Complexion Tone
                </span>
                <h1 className="font-editorial text-3xl md:text-4xl font-light text-primaryText mb-2">
                  Select your Skin Shade
                </h1>
                <p className="text-sm text-primaryText/70 font-light">
                  This helps AI evaluate hyperpigmentation risks and active ingredient tolerances.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4">
                {SKIN_SHADES.map((shade) => (
                  <button
                    key={shade.id}
                    type="button"
                    onClick={() => setSkinShade(shade.id)}
                    className={`p-5 rounded-2xl border flex flex-col items-center justify-center gap-3 transition-all ${
                      skinShade === shade.id
                        ? "border-accent ring-2 ring-accent/40 bg-accent/10"
                        : "border-surfaceBorder bg-surface hover:bg-surface/80"
                    }`}
                  >
                    <div
                      className="w-14 h-14 rounded-full shadow-inner border-2"
                      style={{ backgroundColor: shade.color, borderColor: shade.border }}
                    />
                    <span className="font-editorial text-base font-medium text-primaryText">
                      {shade.title}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3 rounded-full text-xs font-semibold text-primaryText/80 hover:text-primaryText"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-8 py-3.5 rounded-full bg-accent hover:bg-accentHover text-primaryText font-medium text-sm transition-all shadow-derma flex items-center gap-2"
                >
                  <span>Next: Goals</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SKIN GOALS */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <span className="text-xs uppercase tracking-widest text-primaryText/70 font-semibold flex items-center gap-1.5 mb-2">
                  <Target className="w-3.5 h-3.5 text-accent" />
                  Objective Mapping
                </span>
                <h1 className="font-editorial text-3xl md:text-4xl font-light text-primaryText mb-2">
                  What are your primary Skin Goals?
                </h1>
                <p className="text-sm text-primaryText/70 font-light">
                  Select the main concerns you want to address. This helps AI suggest whether ingredients will help or hinder your routine.
                </p>
              </div>

              <div className="flex flex-col gap-3 py-4">
                {SKIN_GOALS.map((goal) => {
                  const isSelected = skinGoals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleGoal(goal)}
                      className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center gap-4 ${
                        isSelected
                          ? "bg-accent border-accent text-primaryText shadow-sm"
                          : "bg-surface border-surfaceBorder text-primaryText/80 hover:bg-surface/80 hover:text-primaryText"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center border ${isSelected ? 'bg-primaryText border-primaryText text-accent' : 'border-surfaceBorder bg-surfaceCard'}`}>
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                      <span className="font-medium text-sm">{goal}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-surfaceBorder/40">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-full text-xs font-semibold text-primaryText/80 hover:text-primaryText"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-8 py-3.5 rounded-full bg-accent hover:bg-accentHover text-primaryText font-medium text-sm transition-all shadow-derma flex items-center gap-2"
                >
                  <span>Next: Barrier Health</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: BARRIER HEALTH */}
          {step === 4 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <span className="text-xs uppercase tracking-widest text-primaryText/70 font-semibold flex items-center gap-1.5 mb-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-accent" />
                  Current State
                </span>
                <h1 className="font-editorial text-3xl md:text-4xl font-light text-primaryText mb-2">
                  How is your Skin Barrier right now?
                </h1>
                <p className="text-sm text-primaryText/70 font-light">
                  If your barrier is currently compromised, AI will flag harsh exfoliants and highly active ingredients.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2">
                {BARRIER_HEALTH.map((barrier) => (
                  <button
                    key={barrier.id}
                    type="button"
                    onClick={() => setBarrierHealth(barrier.id)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      barrierHealth === barrier.id
                        ? "bg-accent/20 border-accent shadow-sm"
                        : "bg-surface border-surfaceBorder/60 hover:bg-surface/80"
                    }`}
                  >
                    <div>
                      <h4 className="font-editorial text-lg font-medium text-primaryText">
                        {barrier.title}
                      </h4>
                      <p className="text-xs text-primaryText/70 font-light mt-0.5">
                        {barrier.desc}
                      </p>
                    </div>
                    {barrierHealth === barrier.id && (
                      <div className="w-6 h-6 rounded-full bg-accent text-primaryText flex items-center justify-center flex-shrink-0">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-full text-xs font-semibold text-primaryText/80 hover:text-primaryText"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="px-8 py-3.5 rounded-full bg-accent hover:bg-accentHover text-primaryText font-medium text-sm transition-all shadow-derma flex items-center gap-2"
                >
                  <span>Next: Environment</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: CLIMATE & ENVIRONMENT */}
          {step === 5 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <span className="text-xs uppercase tracking-widest text-primaryText/70 font-semibold flex items-center gap-1.5 mb-2">
                  <Cloud className="w-3.5 h-3.5 text-accent" />
                  Environmental Factors
                </span>
                <h1 className="font-editorial text-3xl md:text-4xl font-light text-primaryText mb-2">
                  What is your daily climate like?
                </h1>
                <p className="text-sm text-primaryText/70 font-light">
                  Humectants behave differently in dry vs. humid air. The AI adjusts product compatibility based on your environment.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2">
                {CLIMATES.map((env) => (
                  <button
                    key={env.id}
                    type="button"
                    onClick={() => setClimate(env.id)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      climate === env.id
                        ? "bg-accent/20 border-accent shadow-sm"
                        : "bg-surface border-surfaceBorder/60 hover:bg-surface/80"
                    }`}
                  >
                    <div>
                      <h4 className="font-editorial text-lg font-medium text-primaryText">
                        {env.title}
                      </h4>
                      <p className="text-xs text-primaryText/70 font-light mt-0.5">
                        {env.desc}
                      </p>
                    </div>
                    {climate === env.id && (
                      <div className="w-6 h-6 rounded-full bg-accent text-primaryText flex items-center justify-center flex-shrink-0">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-6 py-3 rounded-full text-xs font-semibold text-primaryText/80 hover:text-primaryText"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(6)}
                  className="px-8 py-3.5 rounded-full bg-accent hover:bg-accentHover text-primaryText font-medium text-sm transition-all shadow-derma flex items-center gap-2"
                >
                  <span>Next: Allergies</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: ALLERGIES & SENSITIVITIES */}
          {step === 6 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <span className="text-xs uppercase tracking-widest text-primaryText/70 font-semibold flex items-center gap-1.5 mb-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-accent" />
                  Sensitivities & Reactive Triggers
                </span>
                <h1 className="font-editorial text-3xl md:text-4xl font-light text-primaryText mb-2">
                  Select Known Irritants & Allergies
                </h1>
                <p className="text-sm text-primaryText/70 font-light">
                  AI will flag products containing any selected ingredients as <span className="font-semibold text-red-700">Not Compatible</span>.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 py-4 max-h-72 overflow-y-auto pr-2">
                {ALLERGY_OPTIONS.map((allergy) => {
                  const isSelected = selectedAllergies.includes(allergy);
                  return (
                    <button
                      key={allergy}
                      type="button"
                      onClick={() => toggleAllergy(allergy)}
                      className={`px-4 py-2.5 rounded-full text-xs font-medium border transition-all flex items-center gap-2 ${
                        isSelected
                          ? "bg-accent border-accent text-primaryText shadow-sm"
                          : "bg-surface border-surfaceBorder text-primaryText/80 hover:bg-surface/80"
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{allergy}</span>
                    </button>
                  );
                })}
              </div>

              {selectedAllergies.length > 0 && (
                <p className="text-xs text-accent font-medium">
                  {selectedAllergies.length} sensitive trigger(s) selected
                </p>
              )}

              <div className="pt-4 flex items-center justify-between border-t border-surfaceBorder/40">
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="px-6 py-3 rounded-full text-xs font-semibold text-primaryText/80 hover:text-primaryText"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleFinishWizard}
                  className="px-9 py-3.5 rounded-full bg-accent hover:bg-accentHover text-primaryText font-medium text-sm transition-all shadow-derma-lg flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <span>Please wait...</span>
                  ) : (
                    <>
                      <span>Complete Wizard & Go to Home</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>
      </main>

      <footer className="text-center text-xs text-primaryText/50 py-4">
        © {new Date().getFullYear()} DermaAI. All rights reserved.
      </footer>
    </div>
  );
}