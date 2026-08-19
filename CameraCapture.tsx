"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type FilterKey = "normal" | "vivid" | "mono" | "sepia" | "cool" | "warm" | "invert" | "limeGlow";

const FILTERS: Record<FilterKey, { label: string; css: string }> = {
  normal: { label: "Normal", css: "none" },
  vivid: { label: "Vivid", css: "saturate(1.6) contrast(1.1)" },
  mono: { label: "Mono", css: "grayscale(1) contrast(1.05)" },
  sepia: { label: "Sepia", css: "sepia(0.75) saturate(1.2)" },
  cool: { label: "Cool", css: "saturate(1.2) hue-rotate(190deg) brightness(1.03)" },
  warm: { label: "Warm", css: "saturate(1.3) hue-rotate(-15deg) brightness(1.05)" },
  invert: { label: "Invert", css: "invert(0.85)" },
  limeGlow: { label: "Lime Glow", css: "saturate(1.5) contrast(1.08) brightness(1.05)" },
};

interface CameraCaptureProps {
  /** Called with a JPEG blob once the user confirms a shot. */
  onCapture: (blob: Blob) => void;
  onClose: () => void;
}

export default function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [filter, setFilter] = useState<FilterKey>("normal");
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [permissionState, setPermissionState] = useState<"idle" | "requesting" | "granted" | "denied">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const startCamera = useCallback(async () => {
    setError(null);
    setPermissionState("requesting");
    stopStream();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setPermissionState("granted");
    } catch (err) {
      setPermissionState("denied");
      setError(
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "Camera permission was denied. Allow camera access in your browser settings to take a photo."
          : "Couldn't access the camera on this device."
      );
    }
  }, [facingMode, stopStream]);

  useEffect(() => {
    startCamera();
    return () => stopStream();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Bake the currently selected CSS filter into the captured pixels.
    ctx.filter = FILTERS[filter].css;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Lime Glow adds a subtle brand-colored vignette on top of the bake.
    if (filter === "limeGlow") {
      const gradient = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.15,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.7
      );
      gradient.addColorStop(0, "rgba(184,243,74,0)");
      gradient.addColorStop(1, "rgba(11,61,145,0.25)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setPreviewUrl(URL.createObjectURL(blob));
      },
      "image/jpeg",
      0.92
    );
  }

  function confirmPhoto() {
    canvasRef.current?.toBlob(
      (blob) => {
        if (blob) onCapture(blob);
      },
      "image/jpeg",
      0.92
    );
  }

  function retake() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
  }

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-black">
      <div className="flex items-center justify-between p-3 text-white">
        <button onClick={onClose} className="rounded-full bg-white/10 px-3 py-1.5 text-sm">
          Close
        </button>
        <span className="text-sm font-medium">Product Photo</span>
        <button
          onClick={() => setFacingMode((m) => (m === "environment" ? "user" : "environment"))}
          className="rounded-full bg-white/10 px-3 py-1.5 text-sm"
        >
          Flip
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden">
        {permissionState === "denied" && (
          <div className="flex h-full items-center justify-center p-6 text-center text-white">
            <div>
              <p className="text-sm">{error}</p>
              <button
                onClick={startCamera}
                className="mt-4 rounded-full bg-brand-lime px-5 py-2 text-sm font-semibold text-brand-blue-deep"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {!previewUrl ? (
          <video
            ref={videoRef}
            playsInline
            muted
            className="h-full w-full object-cover"
            style={{ filter: FILTERS[filter].css }}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl} alt="Captured preview" className="h-full w-full object-cover" />
        )}

        {filter === "limeGlow" && !previewUrl && (
          <div className="lime-glow pointer-events-none absolute inset-0 animate-glowPulse" />
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>

      {!previewUrl ? (
        <>
          <div className="flex gap-2 overflow-x-auto px-3 py-3">
            {(Object.keys(FILTERS) as FilterKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  filter === key ? "bg-brand-lime text-brand-blue-deep" : "bg-white/10 text-white"
                }`}
              >
                {FILTERS[key].label}
              </button>
            ))}
          </div>
          <div className="flex justify-center pb-8 pt-1">
            <button
              onClick={capturePhoto}
              disabled={permissionState !== "granted"}
              aria-label="Capture photo"
              className="h-16 w-16 rounded-full border-4 border-white bg-brand-lime disabled:opacity-40"
            />
          </div>
        </>
      ) : (
        <div className="flex justify-center gap-3 pb-8 pt-4">
          <button
            onClick={retake}
            className="rounded-full border border-white/40 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Retake
          </button>
          <button
            onClick={confirmPhoto}
            className="rounded-full bg-brand-lime px-6 py-2.5 text-sm font-semibold text-brand-blue-deep"
          >
            Use Photo
          </button>
        </div>
      )}
    </div>
  );
}
