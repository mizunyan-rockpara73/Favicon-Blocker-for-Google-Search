const listEl = document.getElementById("list");
const countLabel = document.getElementById("countLabel");
const clearAllBtn = document.getElementById("clearAllBtn");

function formatDate(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function renderList(items) {
  listEl.innerHTML = "";
  countLabel.textContent = `${items.length}件`;
  clearAllBtn.style.display = items.length > 0 ? "inline-block" : "none";

  if (items.length === 0) {
    listEl.innerHTML = '<div class="empty">登録されているファビコンはありません</div>';
    return;
  }

  // 新しく登録した順に表示
  const sorted = [...items].sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));

  for (const item of sorted) {
    const row = document.createElement("div");
    row.className = "item";

    const iconBox = document.createElement("div");
    iconBox.className = "icon-box";
    if (item.dataUrl) {
      const img = document.createElement("img");
      img.src = item.dataUrl;
      iconBox.appendChild(img);
    } else {
      iconBox.textContent = "🖼️";
      iconBox.title = "検索結果で再表示されると画像が取得されます";
    }

    const info = document.createElement("div");
    info.className = "info";

    const domain = document.createElement("div");
    domain.className = "domain";
    domain.textContent = item.sampleDomain || "ドメイン不明";
    domain.title = item.sampleDomain || "";

    const meta = document.createElement("div");
    meta.className = "meta";
    const shortHash = item.hash ? item.hash.slice(0, 10) + "..." : "";
    meta.textContent = `${formatDate(item.addedAt)} ・ ID: ${shortHash}`;

    info.appendChild(domain);
    info.appendChild(meta);

    const delBtn = document.createElement("button");
    delBtn.className = "del-btn";
    delBtn.textContent = "解除";
    delBtn.addEventListener("click", () => {
      const next = items.filter((x) => x.hash !== item.hash);
      chrome.storage.local.set({
        blockedFaviconItems: next,
        blockedFaviconHashes: next.map((x) => x.hash)
      });
    });

    row.appendChild(iconBox);
    row.appendChild(info);
    row.appendChild(delBtn);
    listEl.appendChild(row);
  }
}

function loadAndRender() {
  chrome.storage.local.get(["blockedFaviconItems"], (res) => {
    const items = Array.isArray(res.blockedFaviconItems) ? res.blockedFaviconItems : [];
    renderList(items);
  });
}

clearAllBtn.addEventListener("click", () => {
  chrome.storage.local.set({
    blockedFaviconItems: [],
    blockedFaviconHashes: []
  });
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.blockedFaviconItems) {
    renderList(changes.blockedFaviconItems.newValue || []);
  }
});

loadAndRender();