const memoryFallback = new Map();

function getWebStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const storage = window.localStorage;
    const probeKey = '__chat_offline_probe__';
    storage.setItem(probeKey, '1');
    storage.removeItem(probeKey);
    return storage;
  } catch {
    return null;
  }
}

export async function isSecureStorageAvailable() {
  return true;
}

export async function getSecureItem(key) {
  const storage = getWebStorage();
  if (storage) {
    return storage.getItem(key);
  }
  return memoryFallback.has(key) ? memoryFallback.get(key) : null;
}

export async function setSecureItem(key, value) {
  const storage = getWebStorage();
  if (storage) {
    storage.setItem(key, value);
    return;
  }
  memoryFallback.set(key, value);
}

export async function deleteSecureItem(key) {
  const storage = getWebStorage();
  if (storage) {
    storage.removeItem(key);
    return;
  }
  memoryFallback.delete(key);
}
