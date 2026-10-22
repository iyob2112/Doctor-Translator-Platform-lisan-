import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import Layout, { Card, CardTitle, EmptyState, Stat, StatusPill } from "../components/Layout.jsx";
import Icon from "../components/Icon.jsx";
import { deviceLabel, getDeviceFingerprint } from "../lib/device.js";
import { useAuth } from "../context/AuthContext.jsx";

function formatEtb(value) {
  return `${Number(value || 0).toLocaleString("en-ET")} ETB`;
}

function formatWhen(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function HospitalPlans() {
  const { user } = useAuth();
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const { data } = await api.get("/billing/me");
    setMe(data);
    return data;
  }

  useEffect(() => {
    load()
      .then(async (data) => {
        if (!data?.subscription) return;
        try {
          await api.post("/billing/devices", {
            fingerprint: getDeviceFingerprint(),
            label: deviceLabel(),
          });
          await load();
        } catch (err) {
          setError(err.response?.data?.error || "This computer is over the monthly device limit.");
        }
      })
      .catch(() => setError("Could not load plan"));
  }, []);

  async function deactivate(id) {
    await api.delete(`/billing/devices/${id}`);
    await load();
    setMessage("Device deactivated");
  }

  const sub = me?.subscription;
  const mode = me?.activeMode || "none";
  const ondemand = me?.ondemand;
  const rate = ondemand?.rateEtb ?? ondemand?.hourlyRateEtb;
  const rateUnit = ondemand?.rateUnit === "minute" ? "minute" : "hour";
  const rateLabel = rate != null ? `${formatEtb(rate)} / ${rateUnit}` : "—";
  const hospitalName = user?.organization?.name || "Hospital";

  const planTitle =
    mode === "subscription"
      ? sub?.plan?.name || "Monthly plan"
      : mode === "minutes"
        ? "Minute package"
        : mode === "ondemand"
          ? "On-demand"
          : "No active plan";

  return (
    <Layout
      hospitalName={hospitalName}
      title="Current plan"
      description="Your hospital’s active interpretation plan. To change plans or pay, use your account on the Lisan website."
    >
      <div className="mb-4">
        <Link to="/hospital" className="btn-ghost">
          <Icon name="chevron" className="h-4 w-4 rotate-90" />
          Back to desk
        </Link>
      </div>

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

      {me?.unpaidInvoice ? (
        <p className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
          Unpaid bill for {me.unpaidInvoice.periodKey} ({formatEtb(me.unpaidInvoice.totalEtb)}). Settle it on the
          Lisan website to unlock interpretation.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat icon="shield" label="Using now" value={planTitle} />
        {mode === "subscription" ? (
          <Stat
            icon="users"
            label="Devices left"
            value={me?.remaining ?? "—"}
            tone="plum"
          />
        ) : null}
        {mode === "minutes" ? (
          <Stat icon="clock" label="Minutes left" value={me?.remainingMinutes ?? 0} tone="slate" />
        ) : null}
        {mode === "ondemand" ? (
          <Stat icon="coin" label="On-demand rate" value={rateLabel} tone="amber" />
        ) : null}
        {mode === "subscription" ? (
          <Stat
            icon="clock"
            label="Expires"
            value={sub?.expiresAt ? formatWhen(sub.expiresAt) : "—"}
            tone="amber"
          />
        ) : null}
      </div>

      <Card className="mt-6">
        <CardTitle
          icon="coin"
          title="Plan details"
          right={mode !== "none" ? <StatusPill status="active" label="In use" /> : null}
        />

        {mode === "subscription" && sub ? (
          <div className="mt-4 space-y-2 text-sm text-slate-700">
            <p className="font-semibold text-ink">{sub.plan?.name}</p>
            <p>
              {me?.activeCount || 0} of {sub.plan?.maxDevices} computers in use
            </p>
            <p>Started {formatWhen(sub.startsAt)}</p>
            <p>Expires {formatWhen(sub.expiresAt)}</p>
            <p>Auto-renew {sub.autoRenew ? "on" : "off"}</p>
          </div>
        ) : null}

        {mode === "minutes" ? (
          <div className="mt-4 space-y-2 text-sm text-slate-700">
            <p className="font-semibold text-ink">Minute package</p>
            <p>{me?.remainingMinutes ?? 0} minutes remaining</p>
            <p>No device limit on this plan.</p>
          </div>
        ) : null}

        {mode === "ondemand" ? (
          <div className="mt-4 space-y-2 text-sm text-slate-700">
            <p className="font-semibold text-ink">On-demand interpretation</p>
            <p>Rate: {rateLabel}</p>
            <p>
              This month: {me?.currentInvoice?.totalMinutes ?? 0} min ·{" "}
              {formatEtb(me?.currentInvoice?.totalEtb)}
            </p>
          </div>
        ) : null}

        {mode === "none" || mode === "blocked" ? (
          <div className="mt-4">
            <EmptyState
              title="No active plan"
              hint="Manage plans and payments on the Lisan website with your hospital account."
            />
          </div>
        ) : null}

        <p className="mt-5 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Plan changes and payments are handled on the Lisan website — not from this hospital desk.
        </p>
      </Card>

      {mode === "subscription" ? (
        <Card className="mt-6">
          <CardTitle
            icon="users"
            title="Devices"
            hint={
              me?.maxDevices
                ? `This monthly plan works on ${me.maxDevices} computers only.`
                : "Device limits apply on a monthly plan."
            }
          />
          <ul className="mt-4 space-y-2">
            {(me?.devices || []).map((d) => {
              const mine = d.fingerprint === getDeviceFingerprint();
              return (
                <li
                  key={d.id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="min-w-0">
                    <span className="font-medium">{d.label}</span>
                    <span className="ml-2 text-slate-400">{d.isActive ? "Active" : "Off"}</span>
                    {mine ? <span className="ml-2 font-semibold text-brand-700">This computer</span> : null}
                  </span>
                  {d.isActive ? (
                    <button className="btn-ghost w-full sm:w-auto" onClick={() => deactivate(d.id)}>
                      Deactivate
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Card>
      ) : null}
    </Layout>
  );
}
