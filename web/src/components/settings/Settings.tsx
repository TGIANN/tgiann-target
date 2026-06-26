import "../../css/settings.css";
import { AnimatePresence, motion } from "framer-motion";
import { useNuiEvent, fetchNui } from "fivem-nui-react";
import { useEffect, useState } from "react";

type TargetMode = "modern" | "old";

interface SettingsLocale {
  title: string;
  modeLabel: string;
  modernLabel: string;
  modernDesc: string;
  oldLabel: string;
  oldDesc: string;
}

interface OpenData {
  mode: TargetMode;
  locale: SettingsLocale;
}

const DEFAULT_LOCALE: SettingsLocale = {
  title: "Target Settings",
  modeLabel: "Targeting Mode",
  modernLabel: "Modern",
  modernDesc: "",
  oldLabel: "Old",
  oldDesc: "",
};

// /target settings panel. Texts come from the client (locale files); the chosen mode is
// persisted in localStorage and reported back via "setTargetMode".
function Settings() {
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<TargetMode>("modern");
  const [loc, setLoc] = useState<SettingsLocale>(DEFAULT_LOCALE);

  useNuiEvent<OpenData>("openSettings", (data) => {
    if (data?.mode) setMode(data.mode);
    if (data?.locale) setLoc(data.locale);
    setVisible(true);
  });

  useNuiEvent<{ mode: TargetMode }>("settingsState", (data) => {
    if (data?.mode) setMode(data.mode);
  });

  useNuiEvent("closeSettings", () => {
    setVisible(false);
  });

  const close = () => {
    setVisible(false);
    fetchNui("closeSettings").catch(() => undefined);
  };

  const pick = (value: TargetMode) => {
    setMode(value);
    localStorage.setItem("targetMode", value);
    fetchNui("setTargetMode", value).catch(() => undefined);
  };

  useEffect(() => {
    if (!visible) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible]);

  const modes = [
    { value: "modern" as const, label: loc.modernLabel, desc: loc.modernDesc, icon: "fa-solid fa-circle-dot" },
    { value: "old" as const, label: loc.oldLabel, desc: loc.oldDesc, icon: "fa-solid fa-eye" },
  ];

  return (
    <AnimatePresence>
      {visible && (
        <div className="settings_overlay" onClick={close}>
          <motion.div
            className="settings_panel"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="settings_header">
              <div className="settings_title">
                <i className="fa-solid fa-crosshairs"></i>
                <span>{loc.title}</span>
              </div>
              <button className="settings_close" onClick={close}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="settings_section_label">{loc.modeLabel}</div>

            <div className="settings_modes">
              {modes.map((m) => (
                <button
                  key={m.value}
                  className={"settings_mode" + (mode === m.value ? " settings_mode_active" : "")}
                  onClick={() => pick(m.value)}
                >
                  <span className="settings_mode_icon">
                    <i className={m.icon}></i>
                  </span>
                  <span className="settings_mode_text">
                    <span className="settings_mode_label">{m.label}</span>
                    <span className="settings_mode_desc">{m.desc}</span>
                  </span>
                  {mode === m.value && (
                    <i className="fa-solid fa-check settings_mode_check"></i>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default Settings;
