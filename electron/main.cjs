const path = require("node:path");
const { app, BrowserWindow, WebContentsView } = require("electron");

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);

let mainWindow;
const views = [];

function getRendererUrl(panelId) {
  const query = `?panel=${encodeURIComponent(panelId)}`;

  if (isDev) {
    return `${process.env.VITE_DEV_SERVER_URL}${query}`;
  }

  return `file://${path.join(__dirname, "..", "dist", "index.html")}${query}`;
}

function createPanelView(panelId) {
  const view = new WebContentsView({
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      additionalArguments: [`--panel-id=${panelId}`]
    }
  });

  view.webContents.loadURL(getRendererUrl(panelId));
  return view;
}

function getLayoutBounds(width, height) {
  const gap = 12;
  const padding = 12;
  const availableWidth = Math.max(width - padding * 2, 200);
  const availableHeight = Math.max(height - padding * 2, 200);

  if (availableWidth >= 1500) {
    const cellWidth = Math.floor((availableWidth - gap * 2) / 3);
    return [
      { x: padding, y: padding, width: cellWidth, height: availableHeight },
      {
        x: padding + cellWidth + gap,
        y: padding,
        width: cellWidth,
        height: availableHeight
      },
      {
        x: padding + (cellWidth + gap) * 2,
        y: padding,
        width: availableWidth - cellWidth * 2 - gap * 2,
        height: availableHeight
      }
    ];
  }

  if (availableWidth >= 1000) {
    const topHeight = Math.floor((availableHeight - gap) * 0.56);
    const leftWidth = Math.floor((availableWidth - gap) * 0.5);

    return [
      { x: padding, y: padding, width: leftWidth, height: topHeight },
      {
        x: padding + leftWidth + gap,
        y: padding,
        width: availableWidth - leftWidth - gap,
        height: topHeight
      },
      {
        x: padding,
        y: padding + topHeight + gap,
        width: availableWidth,
        height: availableHeight - topHeight - gap
      }
    ];
  }

  const cellHeight = Math.floor((availableHeight - gap * 2) / 3);
  return [
    { x: padding, y: padding, width: availableWidth, height: cellHeight },
    {
      x: padding,
      y: padding + cellHeight + gap,
      width: availableWidth,
      height: cellHeight
    },
    {
      x: padding,
      y: padding + (cellHeight + gap) * 2,
      width: availableWidth,
      height: availableHeight - cellHeight * 2 - gap * 2
    }
  ];
}

function layoutViews() {
  if (!mainWindow) {
    return;
  }

  const [windowWidth, windowHeight] = mainWindow.getContentSize();
  const layout = getLayoutBounds(windowWidth, windowHeight);

  for (let i = 0; i < views.length; i += 1) {
    views[i].setBounds(layout[i]);
  }
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 840,
    minHeight: 620,
    show: false,
    title: "Electron + React + Tailwind + WebContentsView"
  });

  const panelIds = ["A", "B", "C"];

  panelIds.forEach((panelId) => {
    const panelView = createPanelView(panelId);
    mainWindow.contentView.addChildView(panelView);
    views.push(panelView);
  });

  layoutViews();

  mainWindow.on("resize", layoutViews);
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
    views.length = 0;
  });
}

app.whenReady().then(() => {
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
