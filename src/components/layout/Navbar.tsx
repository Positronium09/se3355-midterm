import { Link, NavLink } from "react-router";

const LINKS = [
  { to: "/", label: "home", end: true },
  { to: "/pokemon", label: "pokedex", end: false },
  { to: "/moves", label: "moves", end: false },
  { to: "/abilities", label: "abilities", end: false },
  { to: "/play", label: "play", end: false },
];

export function Navbar() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-4 border-b border-line bg-panel px-4 sm:gap-6">
      <Link
        to="/"
        className="flex shrink-0 items-center gap-2 text-sm font-bold tracking-widest"
      >
        <span className="h-3 w-3 rounded-sm bg-accent" />
        <span className="hidden sm:inline">pokedex</span>
      </Link>
      <nav className="flex min-w-0 gap-1 overflow-x-auto">
        {LINKS.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `shrink-0 rounded-sm px-3 py-1 text-sm ${
                isActive ? "bg-panel-2 text-text" : "text-muted hover:text-text"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
