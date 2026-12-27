"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { SKIN_SHADES, type SkinProfile } from "@/lib/skinProfile";
import { Droplets, Sun, AlertTriangle, Lock, Sliders, ArrowLeft, ShieldCheck, Target, ShieldAlert, Cloud } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<SkinProfile | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    api<{ profile: SkinProfile | null }>("/api/profile")
      .then(({ profile }) => {
        if (profile) setProfile(profile);
        else router.replace("/wizard");
      })
      .catch((err) => setErrorMsg(errorMessage(err)));
  }, [router]);

  const shadeInfo = SKIN_SHADES.find((shade) => shade.id === profile?.skin_shade);

  return (
    <div className="space-y-8 max-w-4xl mx-auto font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-surfaceBorder/60">
        <div>
          <Link
            href="/home"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primaryText/70 hover:text-primaryText mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Scanner</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-editorial text-4xl font-light text-primaryText">
              Skin Details Persona
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-surfaceBorder text-xs font-semibold text-primaryText/80">
              <Lock className="w-3.5 h-3.5 text-accent" />
              <span>Strictly Read-Only</span>
            </span>
          </div>
          <p className="text-sm text-primaryText/70 font-light mt-1">
            Personal dermatological characteristics used by the AI scanning engine.
          </p>
        </div>

        <div>
          <Link
            href="/wizard"
            className="px-6 py-2.5 rounded-full bg-accent hover:bg-accentHover text-primaryText font-medium text-xs transition-all shadow-derma flex items-center gap-2"
          >
            <Sliders className="w-4 h-4" />
            <span>Re-run Wizard to Modify</span>
          </Link>
        </div>
      </div>

      {errorMsg ? (
        <div role="alert" className="p-4 rounded-xl bg-red-100/80 border border-red-200 text-red-800 text-xs flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      ) : !profile ? (
        <div className="p-8 rounded-3xl bg-surfaceCard border border-surfaceBorder animate-pulse space-y-6">
          <div className="h-6 w-48 bg-surfaceBorder rounded" />
          <div className="h-20 w-full bg-surfaceBorder/60 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* User Name & Overview Card */}
          <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-8 shadow-derma flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-accent text-primaryText font-editorial text-3xl font-bold flex items-center justify-center shadow-inner">
                {profile.name[0]}
              </div>
              <div>
                <h2 className="font-editorial text-3xl font-light text-primaryText">
                  {profile.name}
                </h2>
                <p className="text-xs text-primaryText/60 font-light mt-1">
                  Only visible to you when you are signed in
                </p>
              </div>
            </div>

            <div className="px-4 py-2 rounded-2xl bg-surface border border-surfaceBorder text-xs text-primaryText/70 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Private Skin Profile</span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Skin Type */}
            <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-6 md:p-8 shadow-derma space-y-4">
              <div className="flex items-center gap-2 text-primaryText font-editorial text-xl font-medium border-b border-surfaceBorder/60 pb-4">
                <Droplets className="w-5 h-5 text-accent" />
                <span>Skin Type</span>
              </div>
              <div className="p-4 rounded-2xl bg-surface border border-surfaceBorder/60 flex items-center justify-between">
                <span className="font-editorial text-2xl font-bold text-primaryText">
                  {profile.skin_type}
                </span>
              </div>
            </div>

            {/* Barrier Health */}
            <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-6 md:p-8 shadow-derma space-y-4">
              <div className="flex items-center gap-2 text-primaryText font-editorial text-xl font-medium border-b border-surfaceBorder/60 pb-4">
                <ShieldAlert className="w-5 h-5 text-accent" />
                <span>Barrier Health</span>
              </div>
              <div className="p-4 rounded-2xl bg-surface border border-surfaceBorder/60 flex items-center justify-between">
                <span className="font-editorial text-2xl font-bold text-primaryText">
                  {profile.barrier_health}
                </span>
              </div>
            </div>

            {/* Skin Shade */}
            <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-6 md:p-8 shadow-derma space-y-4">
              <div className="flex items-center gap-2 text-primaryText font-editorial text-xl font-medium border-b border-surfaceBorder/60 pb-4">
                <Sun className="w-5 h-5 text-accent" />
                <span>Complexion Shade</span>
              </div>
              <div className="p-4 rounded-2xl bg-surface border border-surfaceBorder/60 flex items-center gap-4">
                <div
                  className="w-10 h-10 rounded-full border-2 shadow-sm flex-shrink-0"
                  style={{ backgroundColor: shadeInfo?.color, borderColor: shadeInfo?.border }}
                />
                <span className="font-editorial text-2xl font-bold text-primaryText block">
                  {profile.skin_shade}
                </span>
              </div>
            </div>

            {/* Climate & Environment */}
            <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-6 md:p-8 shadow-derma space-y-4">
              <div className="flex items-center gap-2 text-primaryText font-editorial text-xl font-medium border-b border-surfaceBorder/60 pb-4">
                <Cloud className="w-5 h-5 text-accent" />
                <span>Climate</span>
              </div>
              <div className="p-4 rounded-2xl bg-surface border border-surfaceBorder/60 flex items-center justify-between">
                <span className="font-editorial text-2xl font-bold text-primaryText">
                  {profile.climate}
                </span>
              </div>
            </div>

          </div>

          {/* Skin Goals Section */}
          <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-6 md:p-8 shadow-derma space-y-4">
            <div className="flex items-center gap-2 text-primaryText font-editorial text-xl font-medium border-b border-surfaceBorder/60 pb-4">
              <Target className="w-5 h-5 text-accent" />
              <span>Primary Skin Goals</span>
            </div>
            {profile.skin_goals.length > 0 ? (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {profile.skin_goals.map((goal) => (
                  <span
                    key={goal}
                    className="px-4 py-2.5 rounded-full text-xs font-semibold bg-surface border border-surfaceBorder text-primaryText shadow-sm"
                  >
                    {goal}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-primaryText/60 font-light py-2">
                No specific goals configured.
              </p>
            )}
          </div>

          {/* Allergies & Sensitivities Section */}
          <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-6 md:p-8 shadow-derma space-y-4">
            <div className="flex items-center justify-between border-b border-surfaceBorder/60 pb-4">
              <div className="flex items-center gap-2 text-primaryText font-editorial text-xl font-medium">
                <AlertTriangle className="w-5 h-5 text-accent" />
                <span>Flagged Allergies & Sensitivities</span>
              </div>
              <span className="text-xs uppercase tracking-wider font-semibold text-accent hidden sm:block">
                {profile.allergies.length} Triggers Active
              </span>
            </div>

            {profile.allergies.length > 0 ? (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {profile.allergies.map((allergy) => (
                  <span
                    key={allergy}
                    className="px-4 py-2.5 rounded-full text-xs font-semibold bg-surface border border-surfaceBorder text-primaryText shadow-sm flex items-center gap-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-accent" />
                    <span>{allergy}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-primaryText/60 font-light py-2">
                No specific ingredient sensitivities configured. Re-run the wizard to add known allergens.
              </p>
            )}
          </div>

        </div>
      )}

    </div>
  );
}