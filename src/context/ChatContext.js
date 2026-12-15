import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import NetInfo from '@react-native-community/netinfo';
import {
  getPendingMessages,
  initDatabase,
  insertContact,
  insertMessage,
  updateMessageStatus,
} from '../db/database';
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from '../storage/authStore';
import { loadSettings, saveSettings } from '../storage/settingsStore';
import { syncMessageToServer } from '../services/syncService';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';

const ChatContext = createContext(null);

const AVATAR_COLORS = ['#2563EB', '#7C3AED', '#059669', '#DB2777', '#D97706', '#0891B2'];

function evaluateNetInfoOnline(state) {
  if (!state) return true;
  return state.isConnected !== false && state.isInternetReachable !== false;
}

export function ChatProvider({ children }) {
  const [isReady, setIsReady] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentUser, setCurrentUser] = useState({
    name: '',
    nim: '',
    isLoggedIn: false,
    tokenPreview: null,
  });

  const [themeMode, setThemeMode] = useState('light');
  const [autoSync, setAutoSync] = useState(true);

  const [deviceOnline, setDeviceOnline] = useState(true);
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const isOnline = deviceOnline && !simulatedOffline;
  const isOnlineRef = useRef(isOnline);
  const autoSyncRef = useRef(autoSync);
  const isSyncingRef = useRef(false);

  useEffect(() => {
    isOnlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    autoSyncRef.current = autoSync;
  }, [autoSync]);

  const theme = useMemo(
    () => (themeMode === 'dark' ? DARK_THEME : LIGHT_THEME),
    [themeMode]
  );

  // Inisialisasi SQLite, SecureStore, AsyncStorage, dan NetInfo saat aplikasi dibuka
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const [dbData, authSession, savedSettings, netState] = await Promise.all([
          initDatabase(),
          loadAuthSession(),
          loadSettings(),
          NetInfo.fetch(),
        ]);

        if (!active) return;
        setContacts(dbData.contacts);
        setMessages(dbData.messages);
        setCurrentUser({
          name: authSession.name,
          nim: authSession.nim,
          isLoggedIn: authSession.isLoggedIn,
          tokenPreview: authSession.token,
        });
        setThemeMode(savedSettings.themeMode);
        setAutoSync(savedSettings.autoSync);
        setDeviceOnline(evaluateNetInfoOnline(netState));
      } catch (error) {
        console.error('Gagal inisialisasi aplikasi:', error);
      } finally {
        if (active) {
          setIsReady(true);
        }
      }
    }

    bootstrap();

    const unsubscribe = NetInfo.addEventListener((state) => {
      setDeviceOnline(evaluateNetInfoOnline(state));
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const syncPendingMessages = useCallback(async () => {
    if (!isOnlineRef.current || isSyncingRef.current) return;

    isSyncingRef.current = true;

    try {
      while (isOnlineRef.current) {
        const pendingQueue = await getPendingMessages();
        if (pendingQueue.length === 0) break;

        setIsSyncing(true);

        for (const pendingMsg of pendingQueue) {
          if (!isOnlineRef.current) break;

          await syncMessageToServer(pendingMsg);

          if (!isOnlineRef.current) break;

          await updateMessageStatus(pendingMsg.id, 'sent');
          setMessages((prev) =>
            prev.map((m) =>
              m.id === pendingMsg.id ? { ...m, status: 'sent' } : m
            )
          );
        }
      }
    } catch (error) {
      console.warn('Gagal menyinkronkan pesan:', error);
    } finally {
      isSyncingRef.current = false;
      setIsSyncing(false);
    }
  }, []);

  // Otomatis sinkronkan pesan pending saat online dan fitur autoSync aktif
  useEffect(() => {
    if (!isReady || !isOnline || !autoSync) return;
    const timer = setTimeout(() => {
      syncPendingMessages();
    }, 0);
    return () => clearTimeout(timer);
  }, [isReady, isOnline, autoSync, syncPendingMessages]);

  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      const nextMode = prev === 'dark' ? 'light' : 'dark';
      saveSettings({ themeMode: nextMode, autoSync: autoSyncRef.current });
      return nextMode;
    });
  }, []);

  const toggleAutoSync = useCallback(() => {
    setAutoSync((prev) => {
      const nextAutoSync = !prev;
      saveSettings({
        themeMode: themeMode === 'dark' ? 'dark' : 'light',
        autoSync: nextAutoSync,
      });
      return nextAutoSync;
    });
  }, [themeMode]);

  const toggleSimulatedOffline = useCallback(() => {
    setSimulatedOffline((prev) => !prev);
  }, []);

  const sendMessage = async (contactId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newMessage = {
      id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      contactId,
      sender: 'me',
      text: trimmed,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };

    await insertMessage(newMessage);
    setMessages((prev) => [...prev, newMessage]);

    if (isOnlineRef.current && autoSyncRef.current) {
      syncPendingMessages();
    }
  };

  const addContact = async (name, role = 'Kontak Baru') => {
    const trimmed = name.trim();
    if (!trimmed) return null;

    const newContact = {
      id: `c_${Date.now()}`,
      name: trimmed,
      role: role.trim() || 'Kontak Baru',
      avatarColor: AVATAR_COLORS[contacts.length % AVATAR_COLORS.length],
      lastSeen: 'Tersimpan lokal',
    };

    await insertContact(newContact);
    setContacts((prev) => [newContact, ...prev]);
    return newContact;
  };

  const loginSimulated = async (name, nim) => {
    const session = await saveAuthSession(name, nim);
    setCurrentUser({
      name: session.name,
      nim: session.nim,
      isLoggedIn: session.isLoggedIn,
      tokenPreview: session.token,
    });
  };

  const logoutSimulated = async () => {
    const session = await clearAuthSession();
    setCurrentUser({
      name: session.name,
      nim: session.nim,
      isLoggedIn: session.isLoggedIn,
      tokenPreview: session.token,
    });
  };

  const totalPendingCount = useMemo(
    () => messages.filter((m) => m.sender === 'me' && m.status === 'pending').length,
    [messages]
  );

  const chatSummaries = useMemo(() => {
    return contacts
      .map((contact) => {
        const contactMessages = messages.filter((m) => m.contactId === contact.id);
        const lastMessage = contactMessages[contactMessages.length - 1] || null;
        const pendingCount = contactMessages.filter(
          (m) => m.sender === 'me' && m.status === 'pending'
        ).length;

        return {
          ...contact,
          lastMessage,
          pendingCount,
          sortTime: lastMessage ? new Date(lastMessage.createdAt).getTime() : 0,
        };
      })
      .sort((a, b) => b.sortTime - a.sortTime);
  }, [contacts, messages]);

  const value = {
    isReady,
    theme,
    themeMode,
    autoSync,
    contacts,
    messages,
    chatSummaries,
    currentUser,
    deviceOnline,
    simulatedOffline,
    isOnline,
    isSyncing,
    totalPendingCount,
    toggleTheme,
    toggleAutoSync,
    toggleSimulatedOffline,
    syncPendingMessages,
    sendMessage,
    addContact,
    loginSimulated,
    logoutSimulated,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChat harus digunakan di dalam ChatProvider');
  }
  return ctx;
}
