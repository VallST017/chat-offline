import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'chat_offline_auth_token';
const USER_KEY = 'chat_offline_auth_user';

export async function loadAuthSession() {
  try {
    const available = await SecureStore.isAvailableAsync();
    if (!available) {
      return { isLoggedIn: false, name: '', nim: '', token: null };
    }

    const [token, userJson] = await Promise.all([
      SecureStore.getItemAsync(TOKEN_KEY),
      SecureStore.getItemAsync(USER_KEY),
    ]);

    if (!token) {
      return { isLoggedIn: false, name: '', nim: '', token: null };
    }

    let parsed = { name: 'Mahasiswa Demo', nim: '22010401' };
    if (userJson) {
      try {
        parsed = JSON.parse(userJson);
      } catch {
        // Fallback ke default jika JSON tidak valid
      }
    }

    return {
      isLoggedIn: true,
      name: parsed.name || 'Mahasiswa Demo',
      nim: parsed.nim || '22010401',
      token,
    };
  } catch (error) {
    console.warn('Gagal membaca sesi dari SecureStore:', error);
    return { isLoggedIn: false, name: '', nim: '', token: null };
  }
}

export async function saveAuthSession(name, nim) {
  const cleanName = name.trim() || 'Mahasiswa Demo';
  const cleanNim = nim.trim() || '22010401';
  const token = `sim-jwt-${cleanNim}-${Date.now().toString(36)}`;

  try {
    const available = await SecureStore.isAvailableAsync();
    if (available) {
      await Promise.all([
        SecureStore.setItemAsync(TOKEN_KEY, token, {
          keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        }),
        SecureStore.setItemAsync(
          USER_KEY,
          JSON.stringify({ name: cleanName, nim: cleanNim }),
          {
            keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
          }
        ),
      ]);
    }
  } catch (error) {
    console.warn('Gagal menyimpan sesi ke SecureStore:', error);
  }

  return {
    isLoggedIn: true,
    name: cleanName,
    nim: cleanNim,
    token,
  };
}

export async function clearAuthSession() {
  try {
    const available = await SecureStore.isAvailableAsync();
    if (available) {
      await Promise.all([
        SecureStore.deleteItemAsync(TOKEN_KEY),
        SecureStore.deleteItemAsync(USER_KEY),
      ]);
    }
  } catch (error) {
    console.warn('Gagal menghapus sesi dari SecureStore:', error);
  }

  return {
    isLoggedIn: false,
    name: '',
    nim: '',
    token: null,
  };
}
