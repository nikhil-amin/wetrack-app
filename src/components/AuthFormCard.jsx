function AuthFormCard({ title, subtitle, children, footer }) {
  return (
    <section className="grid w-full gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-[2rem] bg-slate-950 p-8 text-white shadow-panel sm:p-10">
        <p className="mb-4 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-100">
          Ship faster with clarity
        </p>
        <h1 className="max-w-lg text-4xl font-semibold tracking-tight sm:text-5xl">
          Build calm, consistent project momentum with WeTrack.
        </h1>
        <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">
          A focused workspace for teams that want cleaner execution, visible progress, and less operational noise.
        </p>
      </div>

      <div className="rounded-[2rem] border border-white/70 bg-white/90 p-8 shadow-panel backdrop-blur sm:p-10">
        <div className="mb-8">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950">{title}</h2>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
        </div>
        {children}
        {footer ? <div className="mt-6 text-sm text-slate-600">{footer}</div> : null}
      </div>
    </section>
  );
}

export default AuthFormCard;
