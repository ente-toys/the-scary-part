const state = {
  apps: [],
  selectedId: null,
};

const EXPORT_SIZE = 1200;

const els = {
  topAppRail: document.getElementById("top-app-rail"),
  factsCard: document.getElementById("facts-card"),
  tickerTrack: document.getElementById("ticker-track"),
  shareButton: document.getElementById("share-button"),
  downloadButton: document.getElementById("download-button"),
  shareCard: document.getElementById("share-card"),
};

function getSelectedApp() {
  return state.apps.find((app) => app.id === state.selectedId) ?? state.apps[0];
}

function getSelectedIndex() {
  return state.apps.findIndex((app) => app.id === state.selectedId);
}

function getCenteredApps() {
  if (!state.apps.length) return [];

  const selectedIndex = getSelectedIndex();
  const centerIndex = Math.floor(state.apps.length / 2);
  const startIndex = selectedIndex - centerIndex;

  return Array.from({ length: state.apps.length }, (_, index) => {
    const sourceIndex = (startIndex + index + state.apps.length) % state.apps.length;
    return state.apps[sourceIndex];
  });
}

function formatShareText(app) {
  const lines = app.facts.map((fact) => `${fact.tag}: ${fact.text}`);
  return [`The scary part: ${app.name}`, ...lines, app.sourceUrl].join("\n");
}

function getExportBaseName(app) {
  return `${app.name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/^-|-$/g, "")}-t-and-c`;
}

function getAppIconSrc(app) {
  return app.icon;
}

function renderHighlightedText(text, highlight) {
  if (!highlight) {
    return escapeHtml(text);
  }

  const lowerText = text.toLowerCase();
  const lowerHighlight = highlight.toLowerCase();
  const index = lowerText.indexOf(lowerHighlight);

  if (index === -1) {
    return escapeHtml(text);
  }

  const before = text.slice(0, index);
  const match = text.slice(index, index + highlight.length);
  const after = text.slice(index + highlight.length);

  return `${escapeHtml(before)}<span class="fact-highlight">${escapeHtml(match)}</span>${escapeHtml(after)}`;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildFactsMarkup(app) {
  return app.facts
    .map(
      (fact) => `
        <a class="fact-row" href="${escapeHtml(fact.sourceUrl || app.sourceUrl)}" target="_blank" rel="noreferrer">
          <div class="fact-top">
            <div class="fact-tag">${escapeHtml(fact.tag)}</div>
            <div class="fact-arrow">↗</div>
          </div>
          <p class="fact-text">${renderHighlightedText(fact.text, fact.highlight)}</p>
        </a>
      `,
    )
    .join("");
}

function centerSelectedAppInRail(behavior = "smooth") {
  const selected = els.topAppRail.querySelector(".top-app-item.is-active");
  if (!selected) return;
  selected.scrollIntoView({
    behavior,
    inline: "center",
    block: "nearest",
  });
}

function renderSelectedApp(centerBehavior = "smooth") {
  const app = getSelectedApp();
  if (!app) return;

  els.factsCard.innerHTML = buildFactsMarkup(app);

  renderShareCard(app);
  renderTicker();
  renderTopAppRail();
  centerSelectedAppInRail(centerBehavior);
}

function measureFactsCardHeight() {
  if (!state.apps.length) return;

  const width = Math.round(els.factsCard.getBoundingClientRect().width);
  if (!width) return;

  let maxHeight = 0;

  for (const app of state.apps) {
    const probe = document.createElement("article");
    probe.className = "facts-card facts-card-measure";
    probe.style.width = `${width}px`;
    probe.innerHTML = buildFactsMarkup(app);
    document.body.appendChild(probe);
    maxHeight = Math.max(maxHeight, probe.getBoundingClientRect().height);
    probe.remove();
  }

  if (maxHeight > 0) {
    els.factsCard.style.minHeight = `${Math.ceil(maxHeight)}px`;
  }
}

function renderTopAppRail() {
  const items = getCenteredApps()
    .map(
      (app) => `
        <button
          class="top-app-item ${app.id === state.selectedId ? "is-active" : ""}"
          type="button"
          data-app-id="${app.id}"
          aria-label="Show ${escapeHtml(app.name)}"
          title="${escapeHtml(app.name)}"
        >
          <span class="top-app-icon-frame">
            <img src="${escapeHtml(getAppIconSrc(app))}" alt="${escapeHtml(app.name)}" />
          </span>
          <span class="top-app-dot" aria-hidden="true"></span>
        </button>
      `,
    )
    .join("");

  const ghost = state.apps.length % 2 === 0 ? '<div class="top-app-ghost" aria-hidden="true"></div>' : "";

  els.topAppRail.innerHTML = `${items}${ghost}`;

  els.topAppRail.querySelectorAll("[data-app-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedId = button.getAttribute("data-app-id");
      renderSelectedApp("smooth");
    });
  });
}

function renderTicker() {
  const selectedApp = getSelectedApp();
  const otherApps = state.apps.filter((app) => app.id !== selectedApp.id);
  const loopApps = [...otherApps, ...otherApps];

  els.tickerTrack.innerHTML = loopApps
    .map(
      (app, index) => `
        <button class="ticker-item" type="button" data-app-id="${app.id}" aria-label="Show ${escapeHtml(app.name)} scary terms ${index + 1}">
          <img src="${escapeHtml(getAppIconSrc(app))}" alt="${escapeHtml(app.name)}" />
          <div class="ticker-item-text">
            <div class="ticker-item-label">${escapeHtml(app.name)}</div>
            <div class="ticker-item-copy">${escapeHtml(app.facts[0]?.highlight ?? app.facts[0]?.text ?? "")}</div>
          </div>
        </button>
      `,
    )
    .join("");

  els.tickerTrack.querySelectorAll("[data-app-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedId = button.getAttribute("data-app-id");
      renderSelectedApp("smooth");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function renderShareCard(app) {
  els.shareCard.innerHTML = `
    <div class="share-card-inner">
      <div class="share-brand">
        <div class="share-brand-name">TheScaryPart</div>
      </div>
      <div class="share-top-card">
        <img src="${escapeHtml(getAppIconSrc(app))}" alt="${escapeHtml(app.name)}" />
        <div class="share-top-label">The scary part</div>
      </div>
      <div class="share-facts">
        ${app.facts
          .map(
            (fact) => `
              <div class="share-fact-row">
                <div class="share-fact-tag">${escapeHtml(fact.tag)}</div>
                <div class="share-fact-text">${renderHighlightedText(fact.text, fact.highlight)}</div>
              </div>
            `,
          )
          .join("")}
      </div>
      <div class="share-app-badge">
        <img src="${escapeHtml(getAppIconSrc(app))}" alt="${escapeHtml(app.name)}" />
        <span>${escapeHtml(app.name)}</span>
      </div>
    </div>
  `;
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function wrapText(text, maxChars) {
  const words = text.split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      }
      current = word;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines;
}

function createShareSvgMarkup(app) {
  const width = EXPORT_SIZE;
  const height = EXPORT_SIZE;
  const blocks = [];
  let y = 224;

  for (const fact of app.facts) {
    const lines = wrapText(fact.text, 44);
    const blockHeight = 74 + lines.length * 35;

    const lineSvg = lines
      .map(
        (line, index) => `
          <text x="112" y="${y + 74 + index * 35}" fill="#f1ede6" font-family="JetBrains Mono, Menlo, monospace" font-size="26" letter-spacing="-0.4">${escapeXml(line)}</text>
        `,
      )
      .join("");

    blocks.push(`
      <rect x="76" y="${y}" width="1048" height="${blockHeight}" rx="22" fill="#2b2b2b"/>
      <text x="112" y="${y + 36}" fill="#868686" font-family="JetBrains Mono, Menlo, monospace" font-size="18" letter-spacing="2">${escapeXml(fact.tag.toUpperCase())}</text>
      ${lineSvg}
    `);

    y += blockHeight + 14;
  }

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="${width}" height="${height}" fill="#141414"/>
      <text x="600" y="96" text-anchor="middle" fill="#f1ede6" font-family="JetBrains Mono, Menlo, monospace" font-size="70" font-weight="700" letter-spacing="-5">THE FINE PRINT</text>
      <text x="600" y="162" text-anchor="middle" fill="#f1ede6" font-family="JetBrains Mono, Menlo, monospace" font-size="70" font-weight="700" letter-spacing="-5">THEY </text>
      <text x="702" y="162" fill="#d63b28" font-family="JetBrains Mono, Menlo, monospace" font-size="70" font-weight="700" letter-spacing="-5">BURIED.</text>
      <rect x="76" y="178" width="1048" height="32" rx="16" fill="rgba(255,255,255,0.02)"/>
      <text x="112" y="199" fill="#6f6f6f" font-family="JetBrains Mono, Menlo, monospace" font-size="18">TheScaryPart</text>
      ${blocks.join("")}
    </svg>
  `;
}

function createSvgBlob() {
  const app = getSelectedApp();
  return new Blob([createShareSvgMarkup(app)], {
    type: "image/svg+xml;charset=utf-8",
  });
}

async function copyTextFallback(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  document.body.appendChild(textarea);
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch (_error) {
    copied = false;
  } finally {
    textarea.remove();
  }

  return copied;
}

async function createShareBlob() {
  if (!window.html2canvas) {
    return createSvgBlob();
  }

  const virtualDiv = document.createElement("div");
  virtualDiv.style.cssText = `
    position: fixed;
    left: 0;
    top: 0;
    width: 1500px;
    height: 1500px;
    clip-path: polygon(0 0, 0 0, 0 0);
    pointer-events: none;
    background-color: #121212;
    font-family: "JetBrains Mono", monospace;
  `;

  const clonedCard = els.shareCard.cloneNode(true);
  virtualDiv.appendChild(clonedCard);
  document.body.appendChild(virtualDiv);

  try {
    const canvas = await window.html2canvas(virtualDiv, {
      backgroundColor: "#121212",
      width: 1500,
      height: 1500,
      scale: 1,
      useCORS: true,
      logging: false,
      onclone: (clonedDoc) => {
        const clonedShare = clonedDoc.getElementById("share-card");
        if (clonedShare) {
          clonedShare.style.cssText = `
            position: static !important;
            left: auto !important;
            top: auto !important;
            width: 1500px !important;
            height: 1500px !important;
            display: block !important;
            visibility: visible !important;
            overflow: hidden !important;
            background: #121212 !important;
          `;
        }
      },
    });

    const blob = await new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png", 1);
    });
    return blob ?? createSvgBlob();
  } catch (_error) {
    return createSvgBlob();
  } finally {
    virtualDiv.remove();
  }
}

async function rasterizeSvgBlob(blob) {
  if (blob.type !== "image/svg+xml;charset=utf-8" && blob.type !== "image/svg+xml") {
    return blob;
  }

  const url = URL.createObjectURL(blob);
  try {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = EXPORT_SIZE;
    canvas.height = EXPORT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return blob;
    ctx.drawImage(image, 0, 0, EXPORT_SIZE, EXPORT_SIZE);

    const pngBlob = await new Promise((resolve) => {
      canvas.toBlob((canvasBlob) => resolve(canvasBlob), "image/png", 1);
    });

    return pngBlob ?? blob;
  } catch (_error) {
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function downloadCard() {
  const blob = await rasterizeSvgBlob(await createShareBlob());
  if (!blob) return;
  const app = getSelectedApp();

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${getExportBaseName(app)}.${blob.type === "image/png" ? "png" : "svg"}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

async function shareCard() {
  const blob = await rasterizeSvgBlob(await createShareBlob());
  if (!blob) return "failed";

  const app = getSelectedApp();
  const text = formatShareText(app);
  const extension = blob.type === "image/png" ? "png" : "svg";
  const file = new File([blob], `${getExportBaseName(app)}.${extension}`, {
    type: blob.type,
  });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: `The scary part: ${app.name}`,
        text,
        files: [file],
      });
      return "shared";
    } catch (_error) {
      // Fall through.
    }
  }

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return "copied";
    } catch (_error) {
      // Fall through.
    }
  }

  if (await copyTextFallback(text)) {
    return "copied";
  }

  return "failed";
}

async function init() {
  state.apps = Array.isArray(window.SCARY_APPS)
    ? [...window.SCARY_APPS].sort((left, right) => left.name.localeCompare(right.name))
    : [];

  if (!state.apps.length) {
    throw new Error("Missing app data");
  }

  state.selectedId = state.apps[0]?.id ?? null;
  renderSelectedApp("auto");
  requestAnimationFrame(() => {
    measureFactsCardHeight();
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      renderTopAppRail();
      measureFactsCardHeight();
      centerSelectedAppInRail("auto");
    }, 120);
  });

  els.shareButton.addEventListener("click", async () => {
    els.shareButton.disabled = true;
    els.shareButton.querySelector(".action-label").textContent = "EXPORTING...";
    try {
      const result = await shareCard();
      els.shareButton.querySelector(".action-label").textContent =
        result === "copied" ? "COPIED" : result === "shared" ? "SHARED" : "SHARE";
      if (result !== "failed") {
        window.setTimeout(() => {
          els.shareButton.querySelector(".action-label").textContent = "SHARE";
        }, 1200);
      }
    } finally {
      els.shareButton.disabled = false;
      if (els.shareButton.querySelector(".action-label").textContent === "EXPORTING...") {
        els.shareButton.querySelector(".action-label").textContent = "SHARE";
      }
    }
  });

  els.downloadButton.addEventListener("click", async () => {
    els.downloadButton.disabled = true;
    els.downloadButton.querySelector(".action-label").textContent = "DOWNLOADING...";
    try {
      await downloadCard();
      els.downloadButton.querySelector(".action-label").textContent = "DOWNLOADED";
      window.setTimeout(() => {
        els.downloadButton.querySelector(".action-label").textContent = "DOWNLOAD";
      }, 1200);
    } finally {
      els.downloadButton.disabled = false;
      if (els.downloadButton.querySelector(".action-label").textContent === "DOWNLOADING...") {
        els.downloadButton.querySelector(".action-label").textContent = "DOWNLOAD";
      }
    }
  });
}

init().catch((error) => {
  console.error(error);
  els.factsCard.innerHTML = `<div class="fact-row"><p class="fact-text">Failed to load app data.</p></div>`;
});
