import { app, BrowserWindow } from "electron";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

process.env["ELECTRON_DISABLE_SECURITY_WARNINGS"] = "true";

app.commandLine.appendSwitch("disable-features", "AutofillServerCommunication");

const isDev = !app.isPackaged;

app.on("ready", () => {
  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    icon: !isDev
      ? path.join(__dirname, "../../dist/ico.png")
      : path.join(__dirname, "../../public/ico.png"),
    webPreferences: {
      webSecurity: true,
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  const indexPath = isDev
    ? path.join(__dirname, "../../dist/index.html")
    : path.join(app.getAppPath(), "dist", "index.html");

  mainWindow.loadFile(indexPath).catch((err) => {
    console.error("Error al cargar index.html", err);
  });
});
