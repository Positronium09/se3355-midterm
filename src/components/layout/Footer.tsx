export function Footer() {
  return (
    <footer className="flex flex-wrap items-center gap-x-4 gap-y-0.5 bg-panel px-4 py-1.5 border-line border-t text-[11px] text-muted shrink-0">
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
      <span className="ml-auto">se 3355 midterm</span>
    </footer>
  );
}
