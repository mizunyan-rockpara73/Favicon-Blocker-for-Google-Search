chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "HASH_IMAGE_URL") {
    fetchAndHash(message.url)
      .then((result) => sendResponse(result))
      .catch(() => sendResponse({ hash: null, dataUrl: null }));
    return true;
  }
});

async function fetchAndHash(url) {
  const res = await fetch(url);
  if (!res.ok) return { hash: null, dataUrl: null };
  const contentType = res.headers.get("content-type") || "image/png";
  const buffer = await res.arrayBuffer();

  // SHA-256ハッシュ計算
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hash = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  // ポップアップ表示用のData URL生成
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const dataUrl = `data:${contentType};base64,${btoa(binary)}`;

  return { hash, dataUrl };
}