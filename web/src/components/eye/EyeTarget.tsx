import "../../css/eye.css";
import "../../css/menu.css";
import { AnimatePresence, motion } from "framer-motion";
import { useNuiEvent, fetchNui } from "fivem-nui-react";
import { useState } from "react";
import { MenuOption } from "../../types";

// Old (ox-classic eye) mode UI. The client drives it:
//   "eyeActive"  -> show/hide the eye (boolean).
//   "eyeOptions" -> the inline list of options for whatever the crosshair points at.
// The option list reuses the existing menu design (.target_menu). Clicking an option
// only fires once the client has grabbed the cursor (left-click).
function EyeTarget() {
  const [active, setActive] = useState(false);
  const [options, setOptions] = useState<MenuOption[]>([]);

  useNuiEvent<boolean>("eyeActive", (state) => {
    setActive(!!state);
    if (!state) setOptions([]);
  });

  useNuiEvent<MenuOption[]>("eyeOptions", (data) => {
    setOptions(Array.isArray(data) ? data : []);
  });

  const onSelect = (option: MenuOption) => {
    fetchNui("select", option).catch(() => undefined);
  };

  const hasOptions = options.length > 0;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="eye_root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
        >
          <div className={"eye_reticle" + (hasOptions ? " eye_reticle_active" : "")}>
            <i className="fa-solid fa-eye"></i>
          </div>

          <AnimatePresence>
            {hasOptions && (
              <motion.div
                className="target_menu"
                style={{ pointerEvents: "auto" }}
                initial={{ opacity: 0, x: -12, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -12, scale: 0.96 }}
                transition={{ duration: 0.14, ease: "easeOut" }}
              >
                {options.map((option, index) => (
                  <motion.div
                    key={
                      (option.typeKey ?? "z") +
                      ":" +
                      (option.zoneIndex ?? "") +
                      ":" +
                      option.optionIndex +
                      ":" +
                      option.label
                    }
                    className={
                      "target_menu_option" +
                      (option.builtin === "goback" ? " target_menu_option_back" : "")
                    }
                    onClick={() => onSelect(option)}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03, duration: 0.12 }}
                  >
                    <span className="target_menu_icon_box">
                      <i
                        className={option.icon}
                        style={option.iconColor ? { color: option.iconColor } : undefined}
                      ></i>
                    </span>
                    <span className="target_menu_label">{option.label}</span>
                    {option.arrow && (
                      <i className="fa-solid fa-chevron-right target_menu_arrow"></i>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default EyeTarget;
