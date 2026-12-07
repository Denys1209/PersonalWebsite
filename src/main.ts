import "./styles/style.css";
import "./styles/uiElements/navbar.css";
import "./styles/uiElements/toggle.css";
import "./styles/uiElements/views/normalView/breadcrumbs.css";
import "./styles/uiElements/views/normalView/tui.css";
import "./styles/uiElements/views/terminalView/terminal.css";

import App from "./app";

const root = document.getElementById("app");
if (!root) {
  throw new Error("Missing #app mount element");
}

const app = new App(root);
app.start();
