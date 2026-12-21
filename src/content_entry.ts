import cssText from "./styles.css";
import { startSubFlowContentUI } from "./ui";
import { startUniversalVideoUI } from "./universal_ui";

const isYoutubeDesktop = /(^|\.)youtube\.com$/i.test(location.hostname);

if (isYoutubeDesktop) {
  if (window === window.top) {
    if (!document.getElementById("sf-yt-styles")) {
      const style = document.createElement("style");
      style.id = "sf-yt-styles";
      style.textContent = cssText;
      (document.head || document.documentElement).appendChild(style);
    }
    startSubFlowContentUI();
  }
} else {
  startUniversalVideoUI(cssText);
}
