import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useChat } from '../context/ChatContext';
import ThemeToggleButton from '../components/ThemeToggleButton';

export default function LoginSimulationScreen() {
  const router = useRouter();
  const {
    theme,
    autoSync,
    currentUser,
    toggleTheme,
    toggleAutoSync,
    loginSimulated,
    logoutSimulated,
  } = useChat();

  const [name, setName] = useState(currentUser.name || 'Mahasiswa Demo');
  const [nim, setNim] = useState(currentUser.nim || '22010401');
  const [saving, setSaving] = useState(false);

  const handleLogin = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await loginSimulated(name, nim);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logoutSimulated();
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Ionicons name="chevron-back" size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.topTitle, { color: theme.text }]}>Akun & Pengaturan</Text>
        <ThemeToggleButton theme={theme} onToggle={toggleTheme} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                shadowColor: theme.shadow,
              },
            ]}
          >
            <View style={[styles.heroIcon, { backgroundColor: theme.primarySoft }]}>
              <Ionicons name="lock-closed" size={28} color={theme.primary} />
            </View>

            <Text style={[styles.cardTitle, { color: theme.text }]}>
              Sesi Autentikasi Simulasi
            </Text>
            <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
              {Platform.OS === 'web'
                ? 'Token login simulasi dan identitas pengguna disimpan di localStorage browser sebagai pengganti expo-secure-store pada versi web.'
                : 'Token login simulasi dan identitas pengguna disimpan terenkripsi menggunakan expo-secure-store sehingga tetap aman meski aplikasi ditutup.'}
            </Text>

            <View
              style={[
                styles.statusBox,
                {
                  backgroundColor: currentUser.isLoggedIn ? theme.onlineBg : theme.pendingBg,
                },
              ]}
            >
              <Ionicons
                name={currentUser.isLoggedIn ? 'checkmark-circle' : 'alert-circle'}
                size={18}
                color={currentUser.isLoggedIn ? theme.onlineText : theme.pendingText}
              />
              <Text
                style={[
                  styles.statusText,
                  {
                    color: currentUser.isLoggedIn ? theme.onlineText : theme.pendingText,
                  },
                ]}
              >
                {currentUser.isLoggedIn
                  ? `Aktif (${Platform.OS === 'web' ? 'Web Storage' : 'SecureStore'}) • ${currentUser.tokenPreview}`
                  : `Belum masuk (token belum ada di ${Platform.OS === 'web' ? 'Web Storage' : 'SecureStore'})`}
              </Text>
            </View>

            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Nama Pengguna
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Masukkan nama Anda"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBg,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
            />

            <Text style={[styles.label, { color: theme.textSecondary }]}>
              NIM / ID Mahasiswa
            </Text>
            <TextInput
              value={nim}
              onChangeText={setNim}
              placeholder="Contoh: 22010401"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBg,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
            />

            <Pressable
              onPress={handleLogin}
              disabled={saving}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: theme.primary,
                  opacity: pressed || saving ? 0.85 : 1,
                },
              ]}
            >
              <Ionicons name="log-in-outline" size={18} color={theme.primaryText} />
              <Text style={[styles.primaryBtnText, { color: theme.primaryText }]}>
                {saving ? 'Menyimpan...' : 'Simpan Token & Masuk'}
              </Text>
            </Pressable>

            {currentUser.isLoggedIn ? (
              <Pressable
                onPress={handleLogout}
                style={[styles.logoutBtn, { borderColor: theme.border }]}
              >
                <Ionicons name="log-out-outline" size={18} color={theme.danger} />
                <Text style={[styles.logoutText, { color: theme.danger }]}>
                  Keluar Sesi Simulasi
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View
            style={[
              styles.card,
              styles.settingsCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                shadowColor: theme.shadow,
              },
            ]}
          >
            <Text style={[styles.settingsHeading, { color: theme.text }]}>
              Pengaturan & Tema (AsyncStorage)
            </Text>

            <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: theme.text }]}>
                  Tema Tampilan
                </Text>
                <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                  {theme.mode === 'dark'
                    ? 'Mode Gelap aktif (#0B1120)'
                    : 'Mode Terang aktif (#F5F8FF)'}
                </Text>
              </View>
              <ThemeToggleButton theme={theme} onToggle={toggleTheme} />
            </View>

            <View style={[styles.settingRow, styles.settingRowLast]}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: theme.text }]}>
                  Sinkronisasi Otomatis
                </Text>
                <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                  Otomatis kirim pesan Pending saat kembali online
                </Text>
              </View>
              <Switch
                value={autoSync}
                onValueChange={toggleAutoSync}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  spacer: {
    width: 40,
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  heroIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    marginBottom: 16,
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    marginBottom: 18,
  },
  statusText: {
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 14,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingVertical: 14,
    marginTop: 4,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 13,
    marginTop: 12,
  },
  logoutText: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  settingsCard: {
    marginTop: 16,
  },
  settingsHeading: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  settingRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  settingDesc: {
    fontSize: 12.5,
    marginTop: 3,
    lineHeight: 17,
  },
});
