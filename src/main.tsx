import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { GameBar } from "./components/GameBar";
import { Practice } from "./components/Practice";
import { Dialog } from "./components/Dialog";
import { Celebration } from "./components/Celebration";
import "./styles/game.css";
import { OfflineStatus } from "./app/OfflineStatus";

function Bytebound() {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    import("./app.js").catch((e) => {
      console.error(e);
      setFailed(true);
    });
  }, []);
  if (failed)
    return (
      <main role="alert">
        Bytebound could not start. Your previous save has been left in place.
        Reload to retry.
      </main>
    );
  return (
    <>
      <Header />
      <GameBar />
      <Practice />
      <Dialog />
      <Celebration />
      <OfflineStatus />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Bytebound />);
