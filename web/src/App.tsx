import { useEffect } from "react";
import { fetchNui, useNuiEvent } from "fivem-nui-react";
import Menu from "./components/menu/Menu";
import Crosshair from "./components/crosshair/Crosshair";
import EyeTarget from "./components/eye/EyeTarget";
import Settings from "./components/settings/Settings";
import { setThemeColor, ThemeColorData } from "./setTheme";

function App() {
  useEffect(() => {
    fetchNui("uiReady").catch(() => undefined);

    // Apply the saved mode from localStorage; if absent, the client keeps the convar default.
    const saved = localStorage.getItem("targetMode");
    if (saved === "old" || saved === "modern") {
      fetchNui("setTargetMode", saved).catch(() => undefined);
    }
  }, []);

  useNuiEvent<ThemeColorData>("setThemeColor", (data) => {
    setThemeColor(data);
  });

  return (
    <>
      <Crosshair />
      <EyeTarget />
      <Menu />
      <Settings />
    </>
  );
}

export default App;
