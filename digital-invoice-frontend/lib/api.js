// Used by client components (browser fetch calls).
// Khali string = same-origin: browser "/api/..." call karta hai aur next.config.mjs
// ka rewrite use backend tak forward karta hai (cookie first-party rehti hai).
export const API_URL = "";

// Small wrapper around fetch that always includes the auth cookie and
// throws a readable error on failure. Used by every setup/CRUD page.
export async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }
  return json.data;
}

// Reads a File object (from an <input type="file">) as a base64 data URL,
// used for company logo / category / inventory image uploads.
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
