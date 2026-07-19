import Link from "next/link";

const LINKS = [
  { href: "/portfolio", label: "PORTFOLIO" },
  { href: "/projects", label: "PROJECTS" },
  { href: "/resume", label: "RESUME" },
];

export default function SiteNav({ current }: { current: string }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 py-6">
      <Link href="/" className="group">
        <p className="text-lg font-semibold leading-none tracking-tight text-foreground">
          DATA<span className="text-cyan">{"//"}</span>CITY
        </p>
        <p className="mt-1 font-mono text-[10px] tracking-[0.3em] text-muted transition group-hover:text-cyan">
          ← RETURN TO THE CITY
        </p>
      </Link>
      <nav className="flex gap-2">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            data-active={current === link.href}
            aria-current={current === link.href ? "page" : undefined}
            className="holo-chip rounded-sm px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-muted"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
