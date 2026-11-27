export function Footer() {
  return (
    <footer className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-0.5 border-t border-line bg-panel px-4 py-1.5 text-[11px] text-muted">
      <span>
        data from{" "}
        <a
          href="https://pokeapi.co"
          target="_blank"
          rel="noreferrer"
          className="hover:text-accent"
        >
          pokeapi.co
        </a>
      </span>
      <span className="hidden sm:inline">
        pokemon and its names are trademarks of nintendo, game freak and
        creatures
      </span>
      <span className="ml-auto">se 3355 midterm</span>
    </footer>
  );
}
