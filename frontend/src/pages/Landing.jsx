import { Link } from "react-router-dom";
import { BrandMark } from "../components/Layout.jsx";
import Icon from "../components/Icon.jsx";
import { BRAND_NAME } from "../brand.js";

const steps = [
  {
    icon: "building",
    title: "Provider pages from the desk",
    copy: "On the hospital desk, staff choose video or voice, the unit, and the language needed. One tap pages interpreters who speak that language.",
  },
  {
    icon: "bolt",
    title: "Matching interpreters ring",
    copy: "Every approved interpreter who is online for that language gets the request. The first to accept joins the live session.",
  },
  {
    icon: "video",
    title: "Live call in the room",
    copy: "The interpreter joins by video or voice while the patient stays with the provider. Notes, transfer, and rating stay in the workflow.",
  },
];

const capabilities = [
  {
    icon: "video",
    title: "Video or voice",
    copy: "Start a full video consult, or use voice only when bandwidth is limited. The same desk flow works for both.",
  },
  {
    icon: "language",
    title: "Language matching",
    copy: "Requests go only to interpreters assigned that language by the platform admin. No guessing, no wrong queue.",
  },
  {
    icon: "transfer",
    title: "Live transfer",
    copy: "If an interpreter needs to hand off, another online interpreter for that language can be paged without dropping the hospital side.",
  },
  {
    icon: "star",
    title: "Rating after the call",
    copy: "When the hospital ends a session, they can rate the interpretation with stars, a comment list, and an optional remark.",
  },
  {
    icon: "shield",
    title: "Staff accounts only",
    copy: "Hospitals, interpreters, and admins are created by the platform. There is no patient login and no public self-signup.",
  },
  {
    icon: "clock",
    title: "Plans that fit the desk",
    copy: "Hospitals can run on a monthly device plan, minute packages, or on-demand usage. Unpaid invoices block new consults until settled.",
  },
];

const audiences = [
  {
    icon: "building",
    role: "Hospital desk",
    copy: "One shared login for the exam-room computers on your plan. Contact an interpreter, review sessions, manage units, and see the current plan.",
  },
  {
    icon: "language",
    role: "Interpreter",
    copy: "Go online, take language-matched requests, work from the interpreter console (details, notes, scripts, transfer), and track recent calls.",
  },
  {
    icon: "shield",
    role: "Platform admin",
    copy: "Create hospital and interpreter accounts, assign languages, review sessions, manage billing catalog, and clear flags when needed.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen min-h-[100dvh] bg-ink text-white">
      <section className="relative flex min-h-[100dvh] flex-col overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,rgba(118,165,122,0.55),transparent_55%),radial-gradient(ellipse_at_90%_80%,rgba(255,205,30,0.18),transparent_50%),linear-gradient(165deg,#15433A_0%,#0e2c26_55%,#123830_100%)]" />
          <div className="absolute -right-16 top-24 h-[28rem] w-[28rem] animate-float rounded-full border border-white/10 opacity-40" />
          <div
            className="absolute -right-4 top-40 h-[20rem] w-[20rem] animate-float rounded-full border border-brand-400/30 opacity-50"
            style={{ animationDelay: "1.2s" }}
          />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-ink/80 to-transparent" />
        </div>

        <header className="relative z-10 flex items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8 lg:px-12">
          <BrandMark tone="dark" compact />
          <Link to="/login" className="btn border border-white/20 bg-white/10 px-4 text-white hover:bg-white/15">
            Sign in
          </Link>
        </header>

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-16 pt-10 sm:px-8 lg:px-12">
          <p className="font-display text-6xl font-semibold tracking-tight text-white sm:text-7xl lg:text-8xl">
            {BRAND_NAME}
          </p>
          <p className="mt-2 text-sm font-semibold uppercase tracking-[0.28em] text-gold-400">
            Live interpretation
          </p>
          <h1 className="mt-8 max-w-xl font-display text-2xl leading-snug text-white/95 sm:text-3xl lg:text-4xl">
            Language help in the exam room — without another patient portal.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-white/70 sm:text-lg">
            Hospitals page an interpreter who joins live by video or voice while the patient stays with the provider.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/login" className="btn-brand px-8 py-3.5 text-base shadow-lg shadow-brand-900/40">
              Sign in to the desk
              <Icon name="bolt" className="h-4 w-4" />
            </Link>
            <a href="#how-it-works" className="btn border border-white/20 bg-transparent px-6 py-3.5 text-white hover:bg-white/10">
              See how it works
            </a>
          </div>
        </div>
      </section>

      <section className="relative bg-paper px-5 py-20 text-ink sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl sm:text-4xl">What {BRAND_NAME} is</h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
            {BRAND_NAME} is a live clinic interpretation platform. The patient does not download an app or create an account.
            When language blocks care, the hospital desk pages an approved interpreter. That interpreter joins the same
            consult in real time, interprets everything said, and can hand off or leave notes for the session. After the
            call, the hospital can rate the interpretation so quality stays visible to the platform.
          </p>
        </div>
      </section>

      <section id="how-it-works" className="relative scroll-mt-8 bg-white px-5 py-20 text-ink sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl sm:text-4xl">How a consult runs</h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            From the first page to hang-up, the flow is built for shared hospital computers and approved interpreter desks.
          </p>
          <ol className="mt-12 grid gap-12 md:grid-cols-3 md:gap-10">
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-gold-400">
                  <Icon name={step.icon} className="h-5 w-5" />
                </span>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Step {i + 1}
                </p>
                <p className="mt-2 font-display text-xl">{step.title}</p>
                <p className="mt-2 text-sm leading-7 text-slate-600">{step.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative bg-paper px-5 py-20 text-ink sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl sm:text-4xl">Built into the product</h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            These are the day-to-day tools hospitals and interpreters use after they sign in.
          </p>
          <ul className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((item) => (
              <li key={item.title}>
                <span className="inline-flex text-brand-600">
                  <Icon name={item.icon} className="h-6 w-6" />
                </span>
                <p className="mt-4 font-display text-xl">{item.title}</p>
                <p className="mt-2 text-sm leading-7 text-slate-600">{item.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative bg-ink px-5 py-20 text-white sm:px-8 lg:px-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_0%,rgba(118,165,122,0.28),transparent_40%)]" />
        <div className="relative mx-auto max-w-6xl">
          <h2 className="font-display text-3xl sm:text-4xl">Who uses {BRAND_NAME}</h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-white/65">
            Three roles. One platform. Accounts are issued by the platform admin — staff do not register themselves.
          </p>
          <ul className="mt-12 grid gap-12 md:grid-cols-3 md:gap-10">
            {audiences.map((item) => (
              <li key={item.role}>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-gold-400">
                  <Icon name={item.icon} className="h-5 w-5" />
                </span>
                <p className="mt-5 font-display text-xl">{item.role}</p>
                <p className="mt-2 text-sm leading-7 text-white/65">{item.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative bg-paper px-5 py-20 text-ink sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl sm:text-4xl">Hospital access &amp; billing</h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
            A hospital account is shared for that facility’s exam-room computers. Monthly plans limit how many computers
            can be active at once. Hospitals can also use minute packages or on-demand usage billed after the consult.
            Plan changes and payments are handled on the Lisan website — not from the hospital desk itself. If a bill is
            unpaid, new interpretation is blocked until it is settled.
          </p>
          <p className="mt-6 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
            Interpreters earn based on completed work and enter a payout account so the platform can send monthly pay.
            Languages on an interpreter profile are assigned by admin and cannot be changed by the interpreter.
          </p>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink px-5 py-20 text-white sm:px-8 lg:px-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(118,165,122,0.35),transparent_45%)]" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl">Ready for the desk</h2>
            <p className="mt-3 text-base leading-7 text-white/65">
              Sign in with the hospital, interpreter, or admin account your platform issued. There is no public signup.
            </p>
          </div>
          <Link to="/login" className="btn shrink-0 bg-gold-400 px-8 py-3.5 text-base text-ink hover:bg-gold-300">
            Go to sign in
            <Icon name="chevron" className="h-4 w-4 -rotate-90" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-ink px-5 py-6 text-sm text-white/45 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <span>{BRAND_NAME} · Live clinic interpretation</span>
          <Link to="/login" className="font-semibold text-white/70 hover:text-white">
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}
