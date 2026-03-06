const { contextBridge } = require("electron");

const panelArgument = process.argv.find((argument) =>
  argument.startsWith("--panel-id=")
);

const panelId = panelArgument ? panelArgument.split("=")[1] : "unknown";

contextBridge.exposeInMainWorld("electronPanel", {
  panelId
});
