import type { ReactNode } from "react";

export function SplitView({
  list,
  detail,
  hasDetail,
  listClassName,
}: {
  list: ReactNode;
  detail: ReactNode;
  hasDetail: boolean;
  listClassName: string;
}) {
  return (
    <div className="flex min-h-0 flex-1">
      <aside
        className={`${hasDetail ? "hidden lg:flex" : "flex"} w-full shrink-0 flex-col border-r border-line bg-panel ${listClassName}`}
      >
        {list}
      </aside>
      <section
        className={`${hasDetail ? "block" : "hidden lg:block"} min-w-0 flex-1 overflow-y-auto`}
      >
        {detail}
      </section>
    </div>
  );
}
