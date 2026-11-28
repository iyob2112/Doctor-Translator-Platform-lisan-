import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../hooks/useSocket.js";
import Layout, { Card, CardTitle, EmptyState, Stat, formatDuration } from "../components/Layout.jsx";
import TranslatorRequestModal from "../components/TranslatorRequestModal.jsx";
import Icon from "../components/Icon.jsx";

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatHms(total) {
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export default function TranslatorDashboard() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [incoming, setIncoming] = useState(null);
  const [status, setStatus] = useState("");
  const [accepting, setAccepting] = useState(false);
  const [statusSeconds, setStatusSeconds] = useState(0);
  const [linkDown, setLinkDown] = useState(false);
  const statusSinceRef = useRef(Date.now());
  const online = Boolean(user.translatorProfile?.isOnline);
  const approval = user.translatorProfile?.approvalStatus || "pending";
  const approved = approval === "approved";
  const flagged = Boolean(user.translatorProfile?.flagged);
  const spoken = user.translatorProfile?.languages || [];
  const canGoOnline = approved && !flagged;

  const socketRef = useSocket({
    "translator:request_new": (payload) => setIncoming(payload),
    "session:transfer_requested": (payload) => setIncoming(payload),
    "translator:request_cancelled": (payload) => {
      setIncoming((current) => {
        if (!current) return null;
        const sameRequest = payload?.requestId && current.requestId === payload.requestId;
        const sameSession =
          payload?.session_id &&
          current.session_id === payload.session_id &&
          (!payload?.requestId || !current.requestId);
        return sameRequest || sameSession ? null : current;
      });
    },
    "session:join_ready": (payload) => navigate(`/call/${payload.session_id}`),
    "socket:disconnect": () => {
      setLinkDown(true);
      statusSinceRef.current = Date.now();
      setStatusSeconds(0);
    },
    "socket:connect": () => {
      setLinkDown(false);
      statusSinceRef.current = Date.now();
      setStatusSeconds(0);
    },
    "translator:availability_changed": (payload) => {
      if (payload?.translatorId !== user.id) return;
      setUser((current) =>
        current?.translatorProfile
          ? {
              ...current,
              translatorProfile: {
                ...current.translatorProfile,
                isOnline: Boolean(payload.is_online),
              },
            }
          : current
      );
    },
  });

  async function load() {
    const { data } = await api.get("/sessions");
    setSessions(data.sessions);
  }

  useEffect(() => {
    load().catch(() => setStatus("Could not load interpreter desk"));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setStatusSeconds(Math.max(0, Math.floor((Date.now() - statusSinceRef.current) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    statusSinceRef.current = Date.now();
    setStatusSeconds(0);
  }, [online]);

  const stats = useMemo(() => {
    const completed = sessions.filter((s) => s.status === "completed");
    const minutes = Math.round(
      completed.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / 60
    );
    return { handled: completed.length, minutes };
  }, [sessions]);

  async function toggleOnline() {
    if (!canGoOnline) return;
    try {
      const { data } = await api.patch("/translators/me/availability", {
        is_online: !online,
      });
      setUser(data.user);
    } catch (err) {
      setStatus(err.response?.data?.error || "Could not update availability");
    }
  }

  async function accept() {
    if (!incoming) return;
    const payload = {
      session_id: incoming.session_id,
      requestId: incoming.requestId,
    };
    setAccepting(true);
    setStatus("");
    // Do not capture camera/mic here — CallScreen starts media after join.
    // Capturing early was locking the device ("already in use").
    socketRef.current?.emit("translator:request_accepted", payload);
    setIncoming(null);
    setAccepting(false);
  }

  function decline() {
    socketRef.current?.emit("translator:request_declined", {
      session_id: incoming.session_id,
      requestId: incoming.requestId,
    });
    setIncoming(null);
  }

  const recent = sessions.filter((s) => s.status === "completed" || s.status === "cancelled");

  const availabilityControl = (
    <div className="flex items-center gap-3 rounded-full border border-slate-200/80 bg-white/80 py-1.5 pl-3 pr-2 shadow-soft">
      <span className="font-mono text-xs font-semibold tabular-nums text-slate-500">
        {formatHms(statusSeconds)}
      </span>
      <span className="relative flex h-2.5 w-2.5">
        {online ? (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400" />
        ) : null}
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
            online ? "bg-brand-500" : "bg-slate-400"
          }`}
        />
      </span>
      <span className="hidden text-sm font-semibold sm:inline">{online ? "Online" : "Offline"}</span>
      <button
        onClick={toggleOnline}
        disabled={!canGoOnline}
        role="switch"
        aria-checked={online}
        aria-label="Toggle availability"
        className={`relative h-10 w-[3.5rem] shrink-0 rounded-full transition ${
          online ? "bg-brand-500" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-8 w-8 rounded-full bg-white shadow transition-all ${
            online ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  return (
    <>
      <div
        className={`min-h-screen transition duration-300 ${
          incoming ? "pointer-events-none blur-md brightness-[0.45] saturate-50" : ""
        }`}
      >
        <Layout
          title="Interpreter desk"
          description={
            flagged
              ? "Your account is flagged for review. You cannot take calls until a platform admin clears the flag."
              : approved
                ? "Go online and matching language requests will ring here."
                : "This interpreter account is not active yet. Ask the platform admin."
          }
          titleRight={canGoOnline ? availabilityControl : null}
        >
          {linkDown ? (
            <div className="mb-6 rounded-3xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-900">
              <p className="font-semibold">Connection lost</p>
              <p className="mt-1 text-sm">Reconnecting. Incoming calls may pause until the desk is back online.</p>
            </div>
          ) : null}

          {flagged ? (
            <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 px-5 py-4 text-rose-800">
              <p className="font-semibold">Flagged for review</p>
              <p className="mt-1 text-sm">
                {user.translatorProfile?.flaggedReason ||
                  "This account needs a platform admin review."}
              </p>
            </div>
          ) : null}

          {!approved ? (
            <div className="mb-6 rounded-3xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-900">
              <p className="font-semibold">Waiting for the platform admin</p>
              <p className="mt-1 text-sm">
                Interpreters are added by the platform admin. You cannot go online until they activate this account.
              </p>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Stat icon="check" label="Calls handled" value={stats.handled} />
            <Stat icon="clock" label="Minutes" value={stats.minutes} tone="slate" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
            <Card>
              <CardTitle
                icon="language"
                title="Languages"
                hint="Assigned by the platform admin."
              />
              <div className="mt-4 flex flex-wrap gap-2">
                {spoken.length ? (
                  spoken.map((l) => (
                    <span key={l.id} className="chip-on">
                      <Icon name="check" className="h-3.5 w-3.5" />
                      {l.name}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No languages assigned yet.</p>
                )}
              </div>
              {status ? <p className="mt-4 text-sm text-brand-700">{status}</p> : null}
            </Card>

            <Card>
              <CardTitle icon="clock" title="Recent calls" hint="After a call ends" />
              {!recent.length ? (
                <div className="mt-5">
                  <EmptyState
                    icon="language"
                    title="No recent calls"
                    hint="Go online to start receiving requests."
                  />
                </div>
              ) : (
                <>
                  <div className="mt-5 space-y-3 lg:hidden">
                    {recent.map((s) => (
                      <article
                        key={s.id}
                        className="rounded-3xl border border-slate-200/80 bg-white/80 p-4 text-sm"
                      >
                        <p className="font-semibold">{s.organization?.name || "Hospital"}</p>
                        <p className="mt-1 text-slate-500">
                          {formatDate(s.createdAt)} · {formatTime(s.createdAt)}
                        </p>
                        <p className="mt-2">
                          {s.language?.name || "—"} ·{" "}
                          {s.callMode === "voice" ? "Audio" : "Video"} ·{" "}
                          {formatDuration(s.durationSeconds)}
                        </p>
                      </article>
                    ))}
                  </div>
                  <div className="scroll-area mt-5 hidden overflow-x-auto lg:block">
                    <table className="w-full min-w-[640px] border-separate border-spacing-y-2 text-left text-sm">
                      <thead>
                        <tr className="text-[11px] uppercase tracking-[0.16em] text-slate-400">
                          <th className="px-3 pb-1 font-semibold">Hospital</th>
                          <th className="px-3 pb-1 font-semibold">Duration</th>
                          <th className="px-3 pb-1 font-semibold">Type</th>
                          <th className="px-3 pb-1 font-semibold">Date</th>
                          <th className="px-3 pb-1 font-semibold">Time</th>
                          <th className="px-3 pb-1 font-semibold">Language</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recent.map((s) => (
                          <tr
                            key={s.id}
                            className="bg-white/70 [&>td]:border-y [&>td]:border-slate-200/70 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:rounded-l-2xl [&>td:first-child]:border-l [&>td:last-child]:rounded-r-2xl [&>td:last-child]:border-r"
                          >
                            <td className="font-medium">{s.organization?.name || "—"}</td>
                            <td>{formatDuration(s.durationSeconds)}</td>
                            <td>{s.callMode === "voice" ? "Audio" : "Video"}</td>
                            <td>{formatDate(s.createdAt)}</td>
                            <td>{formatTime(s.createdAt)}</td>
                            <td>{s.language?.name || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </Card>
          </div>
        </Layout>
      </div>

      <TranslatorRequestModal
        request={incoming}
        accepting={accepting}
        onAccept={accept}
        onDecline={decline}
      />
    </>
  );
}
