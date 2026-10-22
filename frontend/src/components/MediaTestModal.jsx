import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { releaseCallMedia } from "../lib/callMedia.js";
import {
  checkDevices,
  checkNetwork,
  deviceErrorMessage,
  sampleMicLevel,
} from "../lib/preCallCheck.js";

function StatusRow({ label, state, detail }) {
  const tone =
    state === "ok"
      ? "text-emerald-700 bg-emerald-50 border-emerald-100"
      : state === "fail"
        ? "text-rose-700 bg-rose-50 border-rose-100"
        : state === "checking"
          ? "text-amber-800 bg-amber-50 border-amber-100"
          : "text-slate-600 bg-slate-50 border-slate-100";
  const icon =
    state === "ok" ? "check" : state === "fail" ? "x" : state === "checking" ? "clock" : "activity";
  return (
    <div className={`flex items-start gap-3 rounded-2xl border px-4 py-3 ${tone}`}>
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/70">
        <Icon name={icon} className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{label}</p>
        <p className="mt-0.5 text-xs opacity-80">{detail || "—"}</p>
      </div>
    </div>
  );
}

/**
 * Anytime device test (internet / mic / camera). Releases media on close
 * so hardware is free for a real call afterward.
 */
export default function MediaTestModal({ open, onClose }) {
  const videoRef = useRef(null);
  const previewStreamRef = useRef(null);
  const [mode, setMode] = useState("video");
  const [running, setRunning] = useState(false);
  const [net, setNet] = useState({ state: "idle", detail: "Not checked yet" });
  const [mic, setMic] = useState({ state: "idle", detail: "Not checked yet", level: 0 });
  const [camera, setCamera] = useState({ state: "idle", detail: "Not checked yet" });
  const [error, setError] = useState("");

  function stopPreview() {
    previewStreamRef.current?.getTracks?.().forEach((t) => t.stop());
    previewStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    releaseCallMedia();
  }

  async function runChecks() {
    const voiceOnly = mode === "voice";
    setRunning(true);
    setError("");
    setNet({ state: "checking", detail: "Testing connection…" });
    setMic({ state: "checking", detail: "Requesting microphone…", level: 0 });
    setCamera(
      voiceOnly
        ? { state: "skip", detail: "Not needed for voice" }
        : { state: "checking", detail: "Requesting camera…" }
    );
    stopPreview();

    try {
      const network = await checkNetwork();
      setNet({
        state: network.ok ? "ok" : "fail",
        detail: network.detail,
        label: network.label,
      });
      if (!network.ok) {
        setError("Internet is too slow for a stable call. Move closer to Wi‑Fi or try again.");
      }
    } catch (err) {
      setNet({ state: "fail", detail: err?.message || "Network check failed" });
    }

    try {
      const devices = await checkDevices(voiceOnly);
      previewStreamRef.current = devices.stream;
      if (videoRef.current && devices.stream && !voiceOnly) {
        videoRef.current.srcObject = devices.stream;
        videoRef.current.play?.()?.catch?.(() => {});
      }
      const level = await sampleMicLevel(devices.stream, 700);
      setMic({
        state: devices.micOk ? "ok" : "fail",
        detail: devices.micOk ? "Microphone is working" : "Microphone not detected",
        level,
      });
      if (!voiceOnly) {
        setCamera({
          state: devices.cameraOk ? "ok" : "fail",
          detail: devices.cameraOk ? "Camera is working" : "Camera not detected",
        });
      }
      if (!devices.micOk || (!voiceOnly && !devices.cameraOk)) {
        setError(deviceErrorMessage(devices, voiceOnly));
      }
    } catch (err) {
      setMic({ state: "fail", detail: err?.message || "Could not open microphone", level: 0 });
      if (!voiceOnly) {
        setCamera({ state: "fail", detail: err?.message || "Could not open camera" });
      }
      setError(deviceErrorMessage({ error: err }, voiceOnly));
    } finally {
      setRunning(false);
    }
  }

  useEffect(() => {
    if (!open) {
      stopPreview();
      return undefined;
    }
    runChecks();
    return () => stopPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] grid place-items-end bg-ink/75 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-lg animate-pop-in overflow-y-auto rounded-t-4xl bg-white p-5 text-ink shadow-lift sm:rounded-4xl sm:p-7">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          <Icon name={mode === "voice" ? "mic" : "video"} className="h-5 w-5" />
        </span>
        <h2 className="mt-4 font-display text-2xl">Test devices</h2>
        <p className="mt-2 text-sm text-slate-500">
          Check your internet, microphone, and camera anytime. When you close this, devices are released for calls.
        </p>

        <div className="mt-4 flex w-full flex-wrap gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
          {[
            { value: "video", label: "Video", icon: "video" },
            { value: "voice", label: "Voice only", icon: "voice" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setMode(item.value)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                mode === item.value ? "bg-ink text-white shadow-sm" : "text-slate-500 hover:text-ink"
              }`}
            >
              <Icon name={item.icon} className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </div>

        {mode === "video" ? (
          <div className="mt-5 overflow-hidden rounded-3xl bg-ink">
            <video ref={videoRef} muted playsInline autoPlay className="aspect-video w-full object-cover" />
          </div>
        ) : null}

        <div className="mt-5 space-y-2">
          <StatusRow
            label={`Internet${net.label ? ` · ${net.label}` : ""}`}
            state={net.state}
            detail={net.detail}
          />
          <StatusRow label="Microphone" state={mic.state} detail={mic.detail} />
          {mic.state === "ok" ? (
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand-500 transition-all"
                style={{ width: `${Math.min(100, Math.round((mic.level || 0) * 200))}%` }}
              />
            </div>
          ) : null}
          {mode === "video" ? <StatusRow label="Camera" state={camera.state} detail={camera.detail} /> : null}
        </div>

        {error ? <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn-ghost flex-1 py-3" onClick={() => runChecks()} disabled={running}>
            {running ? "Testing…" : "Test again"}
          </button>
          <button
            type="button"
            className="btn-dark flex-1 py-3"
            onClick={() => {
              stopPreview();
              onClose?.();
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
