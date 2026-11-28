import { useState } from "react";
import Icon from "./Icon.jsx";

const labels = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Great",
  5: "Excellent",
};

const comments = [
  "Network lagging",
  "Video froze",
  "Audio cutting out",
  "Hard to hear",
  "Call dropped",
  "Interpreter late",
  "Wrong language",
  "No problems",
];

export default function RatingModal({ open, interpreterName, onSubmit, onSkip }) {
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [selected, setSelected] = useState([]);
  const [remark, setRemark] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  function toggleComment(item) {
    setSelected((current) => {
      if (item === "No problems") return current.includes(item) ? [] : ["No problems"];
      const withoutNone = current.filter((value) => value !== "No problems");
      return withoutNone.includes(item)
        ? withoutNone.filter((value) => value !== item)
        : [...withoutNone, item];
    });
  }

  function commentText() {
    const picked = selected.filter((item) => item !== "No problems");
    const extra = remark.trim();
    return [picked.join(" · "), extra].filter(Boolean).join(" — ");
  }

  async function submit() {
    if (!stars) {
      setError("Please choose a star rating.");
      return;
    }
    if (!selected.length && !remark.trim()) {
      setError("Choose a comment or write a remark.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onSubmit({ rating: stars, comment: commentText() });
    } catch (err) {
      setError(err.response?.data?.error || "Could not save rating");
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-lift">
        <p className="font-display text-xl text-ink">Rate this interpretation</p>
        <p className="mt-1 text-sm text-slate-500">
          {interpreterName ? interpreterName : "Your interpreter"}
        </p>

        <div className="mt-5 flex justify-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setStars(n)}
              className="p-1"
              aria-label={`${n} star${n === 1 ? "" : "s"}`}
            >
              <span
                className={`text-3xl ${
                  n <= (hover || stars) ? "text-gold-400" : "text-slate-200"
                }`}
              >
                ★
              </span>
            </button>
          ))}
        </div>
        <p className="mt-1 text-center text-sm font-semibold text-ink">
          {stars ? `${stars} · ${labels[stars]}` : "Tap a star"}
        </p>

        <p className="label mt-5">Comment</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {comments.map((item) => {
            const on = selected.includes(item);
            return (
              <button
                type="button"
                key={item}
                onClick={() => toggleComment(item)}
                className={on ? "chip-on" : "chip-off"}
              >
                {on ? <Icon name="check" className="h-3.5 w-3.5" /> : null}
                {item}
              </button>
            );
          })}
        </div>

        <label className="mt-5 block">
          <span className="label">Remark</span>
          <textarea
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            rows={3}
            placeholder="Or write a remark"
            className="field mt-2"
          />
        </label>

        {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onSkip} className="btn-ghost flex-1">
            Skip
          </button>
          <button type="button" onClick={submit} disabled={busy} className="btn-brand flex-1">
            {busy ? "Saving…" : "Submit"}
            {!busy ? <Icon name="check" className="h-4 w-4" /> : null}
          </button>
        </div>
      </div>
    </div>
  );
}
