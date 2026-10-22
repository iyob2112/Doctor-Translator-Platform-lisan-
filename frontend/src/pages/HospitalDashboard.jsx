import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import Layout, {
  Card,
  CardTitle,
  EmptyState,
  formatDuration,
} from "../components/Layout.jsx";
import Icon from "../components/Icon.jsx";
import JoinLiveButton from "../components/JoinLiveButton.jsx";
import ConsultDesk from "../components/ConsultDesk.jsx";

export default function HospitalDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "sessions" ? "sessions" : searchParams.get("tab") === "units" ? "units" : "call";
  const [hospital, setHospital] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [deptName, setDeptName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const [hRes, sRes] = await Promise.all([
      api.get("/hospital"),
      api.get("/hospital/sessions"),
    ]);
    setHospital(hRes.data.organization);
    setSessions(sRes.data.sessions);
  }

  useEffect(() => {
    load().catch(() => setError("Could not load hospital desk"));
    const timer = setInterval(() => {
      if (tab === "sessions") load().catch(() => {});
    }, 8000);
    return () => clearInterval(timer);
  }, [tab]);

  async function addDepartment(e) {
    e.preventDefault();
    await api.post("/hospital/departments", { name: deptName });
    setDeptName("");
    setMessage("Unit added");
    load();
  }

  const departments = hospital?.departments || [];
  const hospitalName = hospital?.name || user.organization?.name || "Hospital";

  function setTab(next) {
    if (next === "call") setSearchParams({}, { replace: true });
    else setSearchParams({ tab: next }, { replace: true });
  }

  return (
    <Layout
      title="Hospital desk"
      description="Contact an interpreter for live interpretation. Sessions history is under Sessions."
      hospitalName={hospitalName}
      onAddUnits={() => setTab("units")}
    >
      {message ? (
        <p className="mb-4 inline-flex items-center gap-2 rounded-2xl bg-brand-50 px-4 py-2.5 text-sm text-brand-700">
          <Icon name="check" className="h-4 w-4" />
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="mb-4 inline-flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-2.5 text-sm text-rose-600">
          <Icon name="x" className="h-4 w-4" />
          {error}
        </p>
      ) : null}

      <nav className="inline-flex flex-wrap gap-1 rounded-full border border-white/70 bg-white/70 p-1 shadow-soft backdrop-blur">
        {[
          { id: "call", label: "Call", icon: "language" },
          { id: "sessions", label: "Sessions", icon: "activity" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === t.id ? "bg-ink text-white shadow-sm" : "text-slate-500 hover:text-ink"
            }`}
          >
            <Icon name={t.icon} className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "call" ? <ConsultDesk departments={departments} /> : null}

        {tab === "units" ? (
          <Card>
            <CardTitle
              icon="building"
              title="Add Units"
              hint="Providers choose a unit before contacting an interpreter."
              right={
                <button type="button" className="btn-ghost" onClick={() => setTab("call")}>
                  Back to Call
                </button>
              }
            />
            <form className="mt-5 flex flex-col gap-2 sm:flex-row" onSubmit={addDepartment}>
              <input
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                placeholder="Unit name"
                className="field"
                required
              />
              <button className="btn-dark w-full shrink-0 px-5 sm:w-auto">
                <Icon name="plus" className="h-4 w-4" />
                Add unit
              </button>
            </form>
            <ul className="mt-4 space-y-2">
              {departments.map((d) => (
                <li
                  key={d.id}
                  className="rounded-2xl border border-slate-200/80 bg-white/70 px-4 py-3 text-sm font-medium"
                >
                  {d.name}
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {tab === "sessions" ? (
          <Card>
            <CardTitle icon="activity" title="Sessions" />
            {!sessions.length ? (
              <div className="mt-5">
                <EmptyState
                  icon="activity"
                  title="No sessions yet"
                  hint="They appear after this hospital contacts an interpreter."
                />
              </div>
            ) : (
              <>
                <div className="mt-5 space-y-3 md:hidden">
                  {sessions.map((s) => (
                    <article
                      key={s.id}
                      className="rounded-3xl border border-slate-200/80 bg-white/80 p-4"
                    >
                      <p className="text-xs text-slate-400">
                        {new Date(s.createdAt).toLocaleString()}
                      </p>
                      <p className="mt-1 font-semibold">{s.language?.name || "—"}</p>
                      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <dt className="text-[10px] uppercase tracking-wide text-slate-400">Interpreter</dt>
                          <dd className="mt-0.5 font-medium">{s.translator?.fullName || "—"}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase tracking-wide text-slate-400">Duration</dt>
                          <dd className="mt-0.5 font-medium">{formatDuration(s.durationSeconds)}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase tracking-wide text-slate-400">Type</dt>
                          <dd className="mt-0.5 font-medium capitalize">{s.callMode || "—"}</dd>
                        </div>
                      </dl>
                      <div className="mt-3">
                        <JoinLiveButton sessionId={s.id} status={s.status} />
                      </div>
                    </article>
                  ))}
                </div>
                <div className="scroll-area mt-5 hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[560px] border-separate border-spacing-y-2 text-left text-sm">
                    <thead>
                      <tr className="text-[11px] uppercase tracking-[0.16em] text-slate-400">
                        <th className="px-4 pb-1 font-semibold">When</th>
                        <th className="px-4 pb-1 font-semibold">Interpreter</th>
                        <th className="px-4 pb-1 font-semibold">Language</th>
                        <th className="px-4 pb-1 font-semibold">Type</th>
                        <th className="px-4 pb-1 font-semibold">Duration</th>
                        <th className="px-4 pb-1 font-semibold">Live</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((s) => (
                        <tr
                          key={s.id}
                          className="bg-white/70 [&>td]:border-y [&>td]:border-slate-200/70 [&>td]:px-4 [&>td]:py-3 [&>td:first-child]:rounded-l-2xl [&>td:first-child]:border-l [&>td:last-child]:rounded-r-2xl [&>td:last-child]:border-r"
                        >
                          <td className="whitespace-nowrap text-slate-500">
                            {new Date(s.createdAt).toLocaleString()}
                          </td>
                          <td>{s.translator?.fullName || "—"}</td>
                          <td>{s.language?.name || "—"}</td>
                          <td className="capitalize">{s.callMode || "—"}</td>
                          <td>{formatDuration(s.durationSeconds)}</td>
                          <td>
                            <JoinLiveButton sessionId={s.id} status={s.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Card>
        ) : null}
      </div>
    </Layout>
  );
}
