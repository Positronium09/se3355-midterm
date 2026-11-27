import { useParams } from "react-router";
import { AbilityDetail } from "../components/abilities/AbilityDetail";
import { AbilityList } from "../components/abilities/AbilityList";
import { Empty } from "../components/common/Common";
import { SplitView } from "../components/layout/SplitView";

export function AbilitiesPage() {
  const name = useParams().name?.toLowerCase();
  return (
    <SplitView
      listClassName="lg:w-[520px]"
      hasDetail={!!name}
      list={<AbilityList selected={name} />}
      detail={
        name ? (
          <AbilityDetail key={name} name={name} />
        ) : (
          <Empty title="<- select an ability" />
        )
      }
    />
  );
}
