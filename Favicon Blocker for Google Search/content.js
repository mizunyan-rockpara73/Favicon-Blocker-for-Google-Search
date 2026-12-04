const WHITELIST_DOMAINS = [
  "askul.co.jp",
  "komeri.com",
  "lohaco.yahoo.co.jp"
];

let blockedMap = new Map(); // hash -> { hash, dataUrl, sampleDomain, addedAt }
const urlInfoCache = new Map(); // src -> { hash, dataUrl }

// ストレージ読み込み（旧バージョン形式からの自動移行も対応）
chrome.storage.local.get(["blockedFaviconItems", "blockedFaviconHashes"], (res) => {
  const items = Array.isArray(res.blockedFaviconItems) ? res.blockedFaviconItems : [];
  items.forEach((item) => blockedMap.set(item.hash, item));

  if (Array.isArray(res.blockedFaviconHashes)) {
    let migrated = false;
    for (const h of res.blockedFaviconHashes) {
      if (!blockedMap.has(h)) {
        blockedMap.set(h, {
          hash: h,
          dataUrl: null,
          sampleDomain: "(旧バージョンで登録)",
          addedAt: Date.now()
        });
        migrated = true;
      }
    }
    if (migrated) saveBlockedMap();
  }
  scanResults();
});

// ポップアップからの削除などを検知してリアルタイム反映
chrome.storage.onChanged.addListener((changes) => {
  if (changes.blockedFaviconItems) {
    const newItems = changes.blockedFaviconItems.newValue || [];
    blockedMap = new Map(newItems.map((item) => [item.hash, item]));

    // ブロック解除された要素があれば再表示する
    document.querySelectorAll("[data-fb-hidden='1']").forEach((el) => {
      const h = el.dataset.fbHash;
      if (!h || !blockedMap.has(h)) {
        el.style.display = "";
        delete el.dataset.fbHidden;
      }
    });

    scanResults();
  }
});

function saveBlockedMap() {
  const items = Array.from(blockedMap.values());
  chrome.storage.local.set({
    blockedFaviconItems: items,
    blockedFaviconHashes: items.map((i) => i.hash)
  });
}

async function hashText(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getFaviconInfo(src) {
  if (!src) return null;
  if (urlInfoCache.has(src)) return urlInfoCache.get(src);

  let info = null;
  if (src.startsWith("data:image/")) {
    const hash = await hashText(src);
    info = { hash, dataUrl: src };
  } else if (src.startsWith("http")) {
    const res = await chrome.runtime.sendMessage({
      type: "HASH_IMAGE_URL",
      url: src
    });
    if (res?.hash) {
      info = { hash: res.hash, dataUrl: res.dataUrl || null };
    }
  }

  if (info) urlInfoCache.set(src, info);
  return info;
}

function getFirstDomain(container) {
  const links = container.querySelectorAll("a[href^='http']");
  for (const a of links) {
    try {
      const hostname = new URL(a.href).hostname;
      if (!hostname.includes("google.")) return hostname;
    } catch (_) {}
  }
  return "";
}

function isWhitelisted(container) {
  const links = container.querySelectorAll("a[href^='http']");
  for (const a of links) {
    try {
      const hostname = new URL(a.href).hostname;
      if (WHITELIST_DOMAINS.some((d) => hostname === d || hostname.endsWith("." + d))) {
        return true;
      }
    } catch (_) {}
  }
  return false;
}

async function scanResults() {
  const containers = document.querySelectorAll("div.MjjYud, div.g");

  for (const container of containers) {
    if (container.dataset.fbHidden === "1") continue;
    if (isWhitelisted(container)) continue;

    const imgs = container.querySelectorAll("img");
    let faviconImg = null;
    for (const img of imgs) {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (w > 0 && w <= 36 && h > 0 && h <= 36 && img.src) {
        faviconImg = img;
        break;
      }
    }

    if (!faviconImg) continue;

    const info = await getFaviconInfo(faviconImg.src);
    if (!info?.hash) continue;

    if (blockedMap.has(info.hash)) {
      // 旧バージョン登録で画像データが未保存だった場合は自動補完する
      const existing = blockedMap.get(info.hash);
      if (!existing.dataUrl && info.dataUrl) {
        existing.dataUrl = info.dataUrl;
        const domain = getFirstDomain(container);
        if (domain) existing.sampleDomain = domain;
        saveBlockedMap();
      }

      container.style.display = "none";
      container.dataset.fbHidden = "1";
      container.dataset.fbHash = info.hash;
      continue;
    }

    if (!faviconImg.dataset.fbBtnAdded) {
      faviconImg.dataset.fbBtnAdded = "1";
      const btn = document.createElement("button");
      btn.textContent = "🚫";
      btn.title = "このファビコンのサイトをすべてブロック";
      Object.assign(btn.style, {
        marginLeft: "4px",
        padding: "0 3px",
        fontSize: "11px",
        lineHeight: "1.2",
        cursor: "pointer",
        border: "1px solid #ccc",
        borderRadius: "3px",
        background: "#fff",
        opacity: "0.6"
      });
      btn.addEventListener("mouseenter", () => (btn.style.opacity = "1"));
      btn.addEventListener("mouseleave", () => (btn.style.opacity = "0.6"));

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        blockedMap.set(info.hash, {
          hash: info.hash,
          dataUrl: info.dataUrl,
          sampleDomain: getFirstDomain(container) || "不明なドメイン",
          addedAt: Date.now()
        });
        saveBlockedMap();
      });

      faviconImg.parentElement?.appendChild(btn);
    }
  }
}

const observer = new MutationObserver(() => {
  scanResults();
});
observer.observe(document.body, { childList: true, subtree: true });