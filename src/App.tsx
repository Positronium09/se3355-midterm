import { Route, Routes, useMatch } from "react-router";
import "./App.css";
import { Footer } from "./components/layout/Footer";
import { IdleMelt } from "./components/layout/IdleMelt";
import { Navbar } from "./components/layout/Navbar";
import { AbilitiesPage } from "./pages/AbilitiesPage";
import { HomePage } from "./pages/HomePage";
import { MovesPage } from "./pages/MovesPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PlayPage } from "./pages/PlayPage";
import { PokedexPage } from "./pages/PokedexPage";

function App() {
  const onPlayPage = useMatch("/play") !== null;

  return (
    <IdleMelt enabled={!onPlayPage} className="flex h-screen flex-col">
      <Navbar />
      <main className="flex min-h-0 flex-1 flex-col">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pokemon/:id?" element={<PokedexPage />} />
          <Route path="/moves/:name?" element={<MovesPage />} />
          <Route path="/abilities/:name?" element={<AbilitiesPage />} />
          <Route path="/play" element={null} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <div className={onPlayPage ? "flex min-h-0 flex-1" : "hidden"}>
          <PlayPage active={onPlayPage} />
        </div>
      </main>
      <Footer />
    </IdleMelt>
  );
}

export default App;
