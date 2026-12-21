/**
 * Single-file Userscript Entry for iPhone / iPad Safari (Stay / Userscripts)
 * and Android / Desktop Tampermonkey!
 * Injects CSS, installs MAIN-world YouTube caption bridge, and mounts adaptive mobile/desktop UI.
 */
import cssText from "./styles.css";
import { installMainWorldBridge } from "./page_bridge";
import { startSubFlowContentUI } from "./ui";

function injectStyles() {
  if (document.getElementById("sf-userscript-styles")) return;
  const style = document.createElement("style");
  style.id = "sf-userscript-styles";
  style.textContent = cssText;
  (document.head || document.documentElement).appendChild(style);
}

installMainWorldBridge();
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    injectStyles();
    startSubFlowContentUI();
  });
} else {
  injectStyles();
  startSubFlowContentUI();
}
