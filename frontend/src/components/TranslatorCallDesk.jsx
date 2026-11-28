import { useState } from "react";
import Icon from "./Icon.jsx";
import { INTERPRETER_SCRIPTS } from "../data/interpreterScripts.js";
import { TRANSFER_REASONS } from "./TransferModal.jsx";

function Field({ label, value, onChange, readOnly, placeholder }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {readOnly ? (
        <p className="mt-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-ink">
          {value || "—"}
        </p>
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="field mt-1.5 py-2.5"
        />
      )}
    </label>
  );
}

export default function TranslatorCallDesk({
  session,
  doctorName,
  onDoctorName,
  roomLabel,
  onRoomLabel,
  visitReason,
  onVisitReason,
  departmentName,
  onDepartmentName,
  notes,
  onNotes,
  onSave,
  saved,
  saving,
  onHandoff,
  handingOff,
  error,
  deskTab,
  onDeskTab,
  transferReason,
  onTransferReason,
}) {
  const [copiedId, setCopiedId] = useState("");
  const interactionId = session?.id || "";
  const unitId = session?.department?.id || session?.departmentId || "";
  const account = session?.organization?.name || "";

  async function copyScript(script) {
    try {
      await navigator.clipboard.writeText(script.body);
      setCopiedId(script.id);
      setTimeout(() => setCopiedId(""), 1600);
    } catch {
      setCopiedId("");
    }
  }

  const tabs = [
    { id: "details", label: "Call details" },
    { id: "scripts", label: "Scripts" },
    { id: "handling", label: "Handling" },
  ];

  return (
    <aside className="flex min-h-[48vh] w-full flex-col border-b border-slate-200 bg-paper lg:h-screen lg:min-h-0 lg:w-1/2 lg:border-b-0">
      <div className="border-b border-slate-200 bg-ink px-4 py-3 text-white sm:px-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-400">
          Interpreter console
        </p>
        <p className="mt-1 truncate text-sm font-semibold">
          {session?.language?.name || "Language"}
          {session?.callMode === "voice" ? " · Voice" : " · Video"}
        </p>
      </div>

      <div className="grid grid-cols-3 border-b border-slate-200 bg-white">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onDeskTab(tab.id)}
            className={`px-2 py-3 text-xs font-semibold sm:text-sm ${
              deskTab === tab.id
                ? "border-b-2 border-brand-500 text-ink"
                : "text-slate-500 hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="scroll-area min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
        {deskTab === "details" ? (
          <div className="space-y-3">
            <Field label="Interaction ID" value={interactionId} readOnly />
            <Field label="Account" value={account} readOnly />
            <Field label="Unit ID" value={unitId} readOnly />
            <Field
              label="Department"
              value={departmentName}
              onChange={onDepartmentName}
              placeholder="Department"
            />
            <Field
              label="Provider"
              value={doctorName}
              onChange={onDoctorName}
              placeholder="Provider name"
            />
            <Field
              label="Room"
              value={roomLabel}
              onChange={onRoomLabel}
              placeholder="Room"
            />
            <Field
              label="Visit reason"
              value={visitReason}
              onChange={onVisitReason}
              placeholder=""
            />
          </div>
        ) : null}

        {deskTab === "scripts" ? (
          <ul className="space-y-3">
            {INTERPRETER_SCRIPTS.map((script) => (
              <li key={script.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-ink">{script.title}</p>
                  <button
                    type="button"
                    onClick={() => copyScript(script)}
                    className="shrink-0 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    {copiedId === script.id ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{script.body}</p>
              </li>
            ))}
          </ul>
        ) : null}

        {deskTab === "handling" ? (
          <div className="space-y-4">
            <label className="block">
              <span className="label">Notes</span>
              <textarea
                value={notes}
                onChange={(e) => onNotes(e.target.value)}
                rows={8}
                placeholder=""
                className="field mt-1.5 min-h-[10rem]"
              />
            </label>

            <label className="block">
              <span className="label">Transfer</span>
              <select
                value={transferReason}
                onChange={(e) => onTransferReason(e.target.value)}
                className="select mt-1.5"
              >
                <option value="">Select a reason</option>
                {TRANSFER_REASONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={onSave} disabled={saving} className="btn-brand">
                {saving ? "Saving…" : "Save"}
              </button>
              {saved ? (
                <span className="inline-flex items-center gap-1.5 text-sm text-brand-700">
                  <Icon name="check" className="h-4 w-4" />
                  Saved
                </span>
              ) : null}
              <button
                type="button"
                onClick={onHandoff}
                disabled={handingOff || !transferReason}
                className="btn-ghost"
              >
                {handingOff ? "Paging…" : "Transfer call"}
              </button>
            </div>
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
