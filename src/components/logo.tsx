export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="logo-comp" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="50%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <path d="M16 2L4 8v7c0 8.5 5.5 16.5 12 19 6.5-2.5 12-10.5 12-19V8L16 2z" fill="url(#logo-comp)" fillOpacity="0.12" stroke="url(#logo-comp)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M10 16l4-5 4 5-2 3h-4l-2-3z" fill="url(#logo-comp)" fillOpacity="0.6" />
      <path d="M13 22l3 2 3-2" stroke="url(#logo-comp)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="17" r="1.5" fill="url(#logo-comp)" />
    </svg>
  );
}

export function LogoWithText({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo />
      <span className="text-lg font-bold tracking-tight text-slate-900">
        Edge<span className="text-brand-500">Pilot</span>
      </span>
    </div>
  );
}