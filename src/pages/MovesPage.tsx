import { useParams } from "react-router";
import { Empty } from "../components/common/Common";
import { SplitView } from "../components/layout/SplitView";
import { MoveDetail } from "../components/moves/MoveDetail";
import { MoveList } from "../components/moves/MoveList";

export function MovesPage() {
  const name = useParams().name?.toLowerCase();
  return (
    <SplitView
      listClassName="lg:w-[520px]"
      hasDetail={!!name}
      list={<MoveList selected={name} />}
      detail={
        name ? (
          <MoveDetail key={name} name={name} />
        ) : (
          <Empty title="<- select a move" />
        )
      }
    />
  );
}
