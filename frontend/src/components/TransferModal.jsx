import Icon from "./Icon.jsx";

export const TRANSFER_REASONS = [
  "Tired / need a break",
  "Network lagging",
  "Audio problem",
  "Video problem",
  "Wrong language",
  "Need another interpreter",
];

export default function TransferModal({
  open,
  title = "Transfer this call",
  language,
  onSubmit,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-lift">
        <p className="font-display text-xl text-ink">{title}</p>
        <p className="mt-1 text-sm text-slate-500">
          {language ? `${language} · ` : ""}Another interpreter will be paged.
        </p>

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onCancel} className="btn-ghost flex-1">
            Cancel
          </button>
          <button type="button" onClick={onSubmit} className="btn-brand flex-1">
            Transfer call
            <Icon name="transfer" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
