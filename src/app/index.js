import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useChat } from '../context/ChatContext';
import ChatListItem from '../components/ChatListItem';
import NewChatModal from '../components/NewChatModal';
import OfflineBanner from '../components/OfflineBanner';
import ThemeToggleButton from '../components/ThemeToggleButton';

export default function ChatListScreen() {
  const router = useRouter();
  const {
    isReady,
    theme,
    autoSync,
    chatSummaries,
    currentUser,
    deviceOnline,
    simulatedOffline,
    isOnline,
    isSyncing,
    totalPendingCount,
    toggleTheme,
    toggleSimulatedOffline,
    syncPendingMessages,
    addContact,
  } = useChat();

  const [query, setQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const filteredChats = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chatSummaries;
    return chatSummaries.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.lastMessage && item.lastMessage.text.toLowerCase().includes(q))
    );
  }, [chatSummaries, query]);

  const totalPending = totalPendingCount;

  const handleCreateContact = async (name, role) => {
    const created = await addContact(name, role);
    if (created) {
      router.push(`/chat/${created.id}`);
    }
  };

  if (!isReady) {
    return (
      <SafeAreaView
        style={[styles.safeArea, styles.loadingWrap, { backgroundColor: theme.background }]}
      >
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
          Memuat data SQLite & sesi aman...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.title, { color: theme.text }]}>ChatOffline</Text>
        </View>

        <View style={styles.headerActions}>
          <ThemeToggleButton theme={theme} onToggle={toggleTheme} />

          <Pressable
            onPress={() => router.push('/login')}
            style={[
              styles.iconButton,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
            accessibilityLabel="Akun dan pengaturan"
          >
            <Ionicons name="person-outline" size={20} color={theme.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.chipsRow}>
        <Pressable
          onPress={() => router.push('/login')}
          style={[styles.userChip, { backgroundColor: theme.primarySoft }]}
        >
          <Ionicons
            name={currentUser.isLoggedIn ? 'shield-checkmark' : 'log-in-outline'}
            size={13}
            color={theme.primary}
          />
          <Text style={[styles.userChipText, { color: theme.primary }]} numberOfLines={1}>
            {currentUser.isLoggedIn
              ? `${currentUser.name}`
              : 'Belum Login'}
          </Text>
        </Pressable>

        <Pressable
          onPress={toggleSimulatedOffline}
          style={[
            styles.netChip,
            {
              backgroundColor: isOnline ? theme.onlineBg : theme.pendingBg,
              borderColor: isOnline ? theme.onlineBorder : theme.pendingBorder,
            },
          ]}
          accessibilityLabel="Tombol uji offline"
        >
          <Ionicons
            name={isOnline ? 'wifi' : 'cloud-offline-outline'}
            size={14}
            color={isOnline ? theme.onlineText : theme.pendingText}
          />
          <Text
            style={[
              styles.netChipText,
              { color: isOnline ? theme.onlineText : theme.pendingText },
            ]}
          >
            {isOnline
              ? 'Online • Uji Offline'
              : simulatedOffline
              ? 'Offline (Simulasi)'
              : 'Offline (NetInfo)'}
          </Text>
        </Pressable>
      </View>

      <OfflineBanner
        theme={theme}
        isOnline={isOnline}
        deviceOnline={deviceOnline}
        simulatedOffline={simulatedOffline}
        isSyncing={isSyncing}
        pendingCount={totalPending}
        onToggleSimulatedOffline={toggleSimulatedOffline}
      />

      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Ionicons name="search" size={18} color={theme.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari kontak atau isi pesan..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={theme.textMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {totalPending > 0 ? (
        <View style={styles.statusBannerWrap}>
          <View
            style={[
              styles.pendingOverview,
              {
                backgroundColor: theme.pendingBg,
                borderColor: theme.pendingBorder,
              },
            ]}
          >
            <Ionicons name="time-outline" size={16} color={theme.pendingText} />
            <Text style={[styles.pendingOverviewText, { color: theme.pendingText }]}>
              {totalPending} pesan menunggu sinkronisasi (Pending)
            </Text>
            {!autoSync && isOnline && !isSyncing ? (
              <Pressable
                onPress={syncPendingMessages}
                style={[
                  styles.manualSyncBtn,
                  { backgroundColor: theme.card, borderColor: theme.pendingBorder },
                ]}
              >
                <Text style={[styles.manualSyncText, { color: theme.pendingText }]}>
                  Sinkronkan
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      <FlatList
        data={filteredChats}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ChatListItem
            item={item}
            theme={theme}
            onPress={() => router.push(`/chat/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="chatbubbles-outline" size={44} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              Percakapan tidak ditemukan
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Coba kata kunci lain atau ketuk tombol + untuk membuat chat baru.
            </Text>
          </View>
        }
      />

      <Pressable
        onPress={() => setModalVisible(true)}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.primary,
            shadowColor: theme.primary,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}
        accessibilityLabel="Tambah chat baru"
      >
        <Ionicons name="add" size={28} color={theme.primaryText} />
      </Pressable>

      <NewChatModal
        visible={modalVisible}
        theme={theme}
        onClose={() => setModalVisible(false)}
        onCreate={handleCreateContact}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
  },
  headerTextWrap: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  userChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  userChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  netChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  netChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
  },
  statusBannerWrap: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  pendingOverview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  pendingOverviewText: {
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
  manualSyncBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
  },
  manualSyncText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 100,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 56,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13.5,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    right: 22,
    bottom: 26,
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
});
