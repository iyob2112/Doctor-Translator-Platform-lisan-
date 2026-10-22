import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useSocket } from "../hooks/useSocket.js";
import { Card, CardTitle } from "./Layout.jsx";
import Icon from "./Icon.jsx";

function pagingStatus(payload, waiting = false) {
  const suffix = waiting ? " Waiting…" : "";
  if (payload?.sequential || (payload?.queueLength || 0) >= 2) {
    const name = payload.offeredName ? ` (${payload.offeredName})` : "";
    return `Calling interpreter ${payload.offeredIndex} of ${payload.queueLength}${name}. If they do not answer, the next one is offered.${suffix}`;
  }
  const attempt = payload?.attempt || 1;
  const maxAttempts = payload?.maxAttempts || 3;
  return `Attempt ${attempt} of ${maxAttempts} · waiting for the interpreter.${suffix}`;
}

export default function ConsultDesk({ departments = [] }) {
  const navigate = useNavigate();
  const [languages, setLanguages] = useState([]);
  const [languageId, setLanguageId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [callMode, setCallMode] = useState("video");
  const [status, setStatus] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [billing, setBilling] = useState(null);

  useSocket({
    "session:translator_joined": (payload) => {
      setStatus(`${payload.name} joined. Opening the call…`);
      setWaiting(false);
      navigate(`/call/${payload.session_id}`);
    },
    "translator:request_expired": (payload) => {
      setWaiting(false);
      setStatus(
        payload?.unmatched
          ? "No interpreter accepted. Hospital and platform admins were alerted."
          : "No interpreter accepted in time. Try again."
      );
    },
    "translator:request_retrying": (payload) => {
      setWaiting(true);
      setStatus(pagingStatus(payload));
    },
    "session:unmatched": () => {
      setWaiting(false);
      setStatus("No interpreter accepted. Hospital and platform admins were alerted.");
    },
  });

  useEffect(() => {
    Promise.all([api.get("/languages"), api.get("/billing/me").catch(() => ({ data: null }))])
      .then(([langRes, billRes]) => {
        setLanguages(langRes.data.languages);
        setBilling(billRes.data);
      })
      .catch(() => setStatus("Could not load provider desk"));
  }, []);

  async function requestInterpreter() {
    if (!departmentId) {
      setStatus("Choose a unit before contacting an interpreter.");
      return;
    }
    if (!languageId) {
      setStatus("Choose a language before contacting an interpreter.");
      return;
    }
    setWaiting(true);
    setStatus("Opening the session and paging an interpreter…");
    try {
      const { data: created } = await api.post("/sessions", { callMode });
      const session = created.session;
      const { data } = await api.post(`/sessions/${session.id}/request-translator`, {
        language_id: languageId,
        departmentId,
      });
      setStatus(pagingStatus(data, true));
    } catch (err) {
      setWaiting(false);
      setStatus(
        err.response?.data?.error ||
          "Could not contact an interpreter. Check your plan or remaining minutes."
      );
    }
  }

  const blocked = billing?.unpaidInvoice || billing?.activeMode === "blocked";
  const unavailable = !billing?.activeMode || billing.activeMode === "none";

  return (
    <Card>
      <CardTitle
        icon="language"
        title="Contact an Interpreter"
        hint="Choose call type, unit, and language, then page an interpreter."
      />

      {blocked ? (
        <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          Interpretation is blocked until the unpaid bill is settled on the Lisan website
          {billing.unpaidInvoice?.periodKey ? ` (${billing.unpaidInvoice.periodKey})` : ""}.
        </p>
      ) : billing?.activeMode === "subscription" ? (
        <p className="mt-4 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Using monthly plan{billing.subscription?.plan?.name ? `: ${billing.subscription.plan.name}` : ""}.
        </p>
      ) : billing?.activeMode === "minutes" ? (
        <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Using minute package · {billing.remainingMinutes} minutes left.
        </p>
      ) : billing?.activeMode === "ondemand" ? (
        <p className="mt-4 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
          Using on-demand
          {billing.ondemand?.rateEtb != null
            ? ` at ${Number(billing.ondemand.rateEtb).toLocaleString("en-ET")} ETB/${
                billing.ondemand.rateUnit === "minute" ? "minute" : "hour"
              }`
            : ""}
          .
        </p>
      ) : (
        <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          Interpretation is unavailable. Open Plans to see your current plan, or manage billing on the Lisan website.
        </p>
      )}

      <div className="mt-6">
        <p className="label">Call type</p>
        <div className="mt-2 flex w-full flex-wrap gap-1 rounded-full border border-slate-200 bg-white/70 p-1 sm:inline-flex sm:w-auto">
          {[
            { value: "video", label: "Video", icon: "video" },
            { value: "voice", label: "Voice only", icon: "voice" },
          ].map((mode) => (
            <button
              key={mode.value}
              type="button"
              onClick={() => setCallMode(mode.value)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition sm:flex-none sm:py-2 ${
                callMode === mode.value ? "bg-ink text-white shadow-sm" : "text-slate-500 hover:text-ink"
              }`}
            >
              <Icon name={mode.icon} className="h-4 w-4" />
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <p className="label">Unit</p>
          {departments.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {departments.map((d) => {
                const on = departmentId === d.id;
                return (
                  <button
                    type="button"
                    key={d.id}
                    onClick={() => setDepartmentId(d.id)}
                    className={on ? "chip-on" : "chip-off"}
                  >
                    {on ? <Icon name="check" className="h-3.5 w-3.5" /> : null}
                    {d.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">Add a unit from the hospital menu (Add Units).</p>
          )}
        </div>
        <div>
          <p className="label">Language needed</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {languages.map((l) => {
              const on = languageId === l.id;
              return (
                <button
                  type="button"
                  key={l.id}
                  onClick={() => setLanguageId(l.id)}
                  className={on ? "chip-on" : "chip-off"}
                >
                  {on ? <Icon name="check" className="h-3.5 w-3.5" /> : null}
                  {l.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={waiting || blocked || unavailable || !departmentId || !languageId}
        onClick={requestInterpreter}
        className="btn-brand mt-6 h-[46px] w-full px-6 sm:w-auto"
      >
        {waiting ? (
          <>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
            </span>
            Paging…
          </>
        ) : (
          <>
            <Icon name="bolt" className="h-4 w-4" />
            Contact an Interpreter
          </>
        )}
      </button>

      {status ? (
        <p className="mt-5 flex items-start gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <Icon name="spark" className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
          {status}
        </p>
      ) : null}
    </Card>
  );
}
