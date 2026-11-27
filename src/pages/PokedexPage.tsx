import { useParams } from "react-router";
import { Empty } from "../components/common/Common";
import { SplitView } from "../components/layout/SplitView";
import { PokemonDetail } from "../components/pokemon/PokemonDetail";
import { PokemonList } from "../components/pokemon/PokemonList";

export function PokedexPage() {
  const id = useParams().id?.toLowerCase();
  return (
    <SplitView
      listClassName="lg:w-[340px]"
      hasDetail={!!id}
      list={<PokemonList selected={id} />}
      detail={
        id ? (
          <PokemonDetail id={id} />
        ) : (
          <Empty
            title="<- select a pokemon"
            hint="use <- / -> to browse once one is open"
          />
        )
      }
    />
  );
}
