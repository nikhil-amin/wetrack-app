function AuthFormCard({ title, subtitle, children, footer }) {
  return (
    <section className="grid w-full gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
      <div className="rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 text-white shadow-[0_30px_80px_rgba(2,6,23,0.65)] backdrop-blur-xl sm:p-8 lg:p-10">
        <p className="mb-4 inline-flex rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-100">
          Shared finance, sharper clarity
        </p>
        <h1 className="max-w-lg text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Run household money with the calm of a premium finance app.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base lg:text-lg">
          Track spending, compare contributions, and keep every expense visible in one focused dashboard built for two.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-10">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Realtime sync</p>
            <p className="mt-3 text-2xl font-bold text-white">Live household feed</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Smart summary</p>
            <p className="mt-3 text-2xl font-bold text-white">Instant settle-up view</p>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.55)] backdrop-blur-xl sm:p-8 lg:p-10">
        <div className="mb-6 lg:mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">{subtitle}</p>
        </div>
        {children}
        {footer ? <div className="mt-6 text-sm text-slate-400">{footer}</div> : null}
      </div>
    </section>
  );
}

export default AuthFormCard;
