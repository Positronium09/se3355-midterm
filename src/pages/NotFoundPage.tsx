import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <div className="text-4xl font-bold text-limit">404</div>
      <div className="text-sm text-muted">this page does not exist</div>
      <Link to="/" className="text-sm text-accent hover:underline">
        {"<-"} back home
      </Link>
    </div>
  );
}
