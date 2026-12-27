"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CameraIcon, CheckIcon, ClipboardTextIcon, FlaskIcon, ImageSquareIcon } from "@phosphor-icons/react/dist/ssr";
import { UNSAVED, useAppData } from "@/components/AppData";
import { PhotoPanel } from "@/components/Frame";
import Ring from "@/components/Ring";
import { IconTiles } from "@/components/Tiles";
import stones from "@/public/images/stones.webp";
import { api, ApiError, errorMessage } from "@/lib/api";
import { prepareImage } from "@/lib/prepareImage";
import { DAILY_SCAN_LIMIT, IMAGE_MIME_TYPES, MAX_INGREDIENTS_CHARS, MAX_PRODUCT_NAME_CHARS, type ScanRecord, type ScanResult } from "@/lib/scan";

type Mode = "paste" | "upload" | "camera";

const MODES = [
  { id: "paste", label: "Paste", icon: ClipboardTextIcon },
  { id: "upload", label: "Upload", icon: ImageSquareIcon },
  { id: "camera", label: "Camera", icon: CameraIcon },
  { id: "example", label: "Example", icon: FlaskIcon },
] as const;

const EXAMPLE = {
  name: "Everyday moisturiser",
  text: "Aqua, Glycerin, Caprylic/Capric Triglyceride, Cetearyl Alcohol, Niacinamide, Dimethicone, Butyrospermum Parkii (Shea) Butter, Tocopherol, Phenoxyethanol, Parfum, Limonene",
};

/** Saved scans have an id. If saving failed, the result still arrives without one. */
type NewScan = ScanResult & Partial<Pick<ScanRecord, "id">>;

export const INGREDIENTS_FIELD = "ingredients";

export default function Scanner() {
  const router = useRouter();
  const { profile, addScan, setUnsaved, usedToday, setChecksLeft } = useAppData();
  const [mode, setMode] = useState<Mode>("paste");
  const [text, setText] = useState("");
  const [productName, setProductName] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "checking" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraReady(false);
  };

  // Turn the camera off when leaving the page.
  useEffect(() => () => streamRef.current?.getTracks().forEach((track) => track.stop()), []);

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser can't use the camera. Upload a photo instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 } } });
      if (!videoRef.current) {
        // The user left the camera tab while the permission prompt was open.
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      setCameraReady(true);
    } catch {
      setError("The camera is blocked or missing. Allow it in your browser's site settings, or upload a photo instead.");
    }
  };

  const selectMode = (next: Mode | "example") => {
    if (next === "example") {
      setText(EXAMPLE.text);
      setProductName(EXAMPLE.name);
    }
    const target = next === "example" ? "paste" : next;
    setError(null);
    if (target === mode) return;
    stopCamera();
    setImage(null);
    setMode(target);
    if (target === "camera") startCamera();
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    setImage(canvas.toDataURL("image/jpeg", 0.9));
    stopCamera();
  };

  const chooseFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      setImage(await prepareImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "That image could not be opened. Try another one.");
    }
  };

  const check = async (event: React.FormEvent) => {
    event.preventDefault();
    if (mode === "paste" && !text.trim()) {
      setError("Paste the ingredient list first.");
      return;
    }
    if (mode !== "paste" && !image) {
      setError(mode === "upload" ? "Choose a photo of the label first." : "Take a photo of the label first.");
      return;
    }
    setPhase("checking");
    setError(null);
    try {
      const data = await api<{ scan: NewScan; saved: boolean; remaining: number }>("/api/analyze", "POST", {
        productName: productName.trim() || undefined,
        ingredientsText: mode === "paste" ? text : undefined,
        imageBase64: mode === "paste" ? undefined : image,
      });
      setPhase("done");
      setChecksLeft(data.remaining);
      const scan: ScanRecord = { ...data.scan, id: data.scan.id ?? UNSAVED, ingredients: data.scan.ingredients ?? [] };
      if (data.scan.id) addScan(scan);
      else setUnsaved(scan);
      // Let the ring close before the result opens.
      setTimeout(() => router.push(`/history/${scan.id}`), 450);
    } catch (err) {
      if (err instanceof ApiError && err.code === "DAILY_LIMIT_REACHED") setChecksLeft(0);
      setError(errorMessage(err));
      setPhase("idle");
    }
  };

  if (phase !== "idle") {
    const done = phase === "done";
    return (
      <PhotoPanel image={stones} title={done ? "Your result is ready" : "Reading the label"} text={done ? undefined : "This usually takes a few seconds."}>
        <div role="status" className="flex flex-col items-center pb-10">
          <Progress done={done} />
          <span className="sr-only">{done ? "Analyzed" : "Checking the ingredients"}</span>
        </div>
      </PhotoPanel>
    );
  }

  const left = DAILY_SCAN_LIMIT - usedToday;

  return (
    <PhotoPanel image={stones} title="Check a product" text="Paste the list, or photograph the back of the bottle.">
      <form onSubmit={check} aria-label="Check a product" className="rounded-card bg-beige p-2.5">
        <div key={mode} className="swap px-2 pb-3 pt-2">
          {mode === "paste" && (
            <>
              <label htmlFor={INGREDIENTS_FIELD} className="label">
                Ingredient list
              </label>
              <textarea
                id={INGREDIENTS_FIELD}
                rows={4}
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={MAX_INGREDIENTS_CHARS}
                placeholder="Aqua, Glycerin, Niacinamide…"
                className="field resize-none text-[15px] leading-relaxed"
              />
            </>
          )}

          {mode !== "paste" && image && (
            <figure className="overflow-hidden rounded-control bg-cream">
              {/* eslint-disable-next-line @next/next/no-img-element -- in-memory preview, nothing to optimize */}
              <img src={image} alt="The label photo you added" className="h-40 w-full object-contain" />
              <figcaption className="border-t border-taupe px-2">
                <button
                  type="button"
                  className="link min-h-11 px-3 text-[15px]"
                  onClick={() => {
                    setImage(null);
                    if (mode === "camera") startCamera();
                  }}
                >
                  {mode === "camera" ? "Retake photo" : "Choose another photo"}
                </button>
              </figcaption>
            </figure>
          )}

          {mode === "upload" && !image && (
            <label
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                chooseFile(event.dataTransfer.files[0]);
              }}
              className={`flex min-h-[156px] cursor-pointer flex-col items-center justify-center rounded-control border border-dashed px-6 text-center transition duration-200 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-espresso ${
                dragging ? "border-espresso bg-taupe/60" : "border-chocolate/65 bg-cream hover:border-espresso"
              }`}
            >
              <span className="link font-medium">Choose a photo of the label</span>
              <span className="mt-1 text-sm text-chocolate">JPEG, PNG or WebP. Photos are never stored.</span>
              <input
                type="file"
                accept={IMAGE_MIME_TYPES.join(",")}
                className="sr-only"
                onChange={(event) => {
                  chooseFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
          )}

          {mode === "camera" && !image && (
            <div className="overflow-hidden rounded-control bg-espresso">
              <video ref={videoRef} autoPlay playsInline muted className="h-44 w-full object-cover" />
              <div className="p-2">
                <button type="button" onClick={capture} disabled={!cameraReady} className="btn-light w-full rounded-[14px]">
                  {cameraReady ? "Take photo" : "Waiting for the camera"}
                </button>
              </div>
            </div>
          )}

          <label htmlFor="product-name" className="label mt-3">
            Product name <span className="font-normal text-chocolate">(optional)</span>
          </label>
          <input
            id="product-name"
            type="text"
            value={productName}
            onChange={(event) => setProductName(event.target.value)}
            maxLength={MAX_PRODUCT_NAME_CHARS}
            autoComplete="off"
            className="field text-[15px]"
          />
        </div>

        <IconTiles label="How to add the ingredients" items={MODES} value={mode} onChange={selectMode} />

        {error && (
          <p role="alert" className="alert swap mt-2.5">
            {error}
          </p>
        )}
        <button type="submit" disabled={!profile} className="btn-dark btn-block mt-2.5">
          Check ingredients
        </button>
        <p className="px-2 pb-1 pt-2.5 text-center text-[13px] text-chocolate">
          {left > 0 ? `${left} of ${DAILY_SCAN_LIMIT} checks left today` : "No checks left today. They reset at midnight UTC."}
        </p>
      </form>
    </PhotoPanel>
  );
}

/** Fills while the server works and closes when the answer arrives. */
function Progress({ done }: { done: boolean }) {
  const [value, setValue] = useState(4);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setValue(done ? 100 : 88));
    return () => cancelAnimationFrame(frame);
  }, [done]);
  return (
    <Ring value={value} seconds={done ? 0.35 : 7}>
      {done ? <CheckIcon size={64} weight="bold" className="tick" aria-hidden /> : <span className="display px-10 text-[22px]">Checking each ingredient</span>}
    </Ring>
  );
}
