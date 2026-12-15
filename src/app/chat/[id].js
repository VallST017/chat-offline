import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useChat } from '../../context/ChatContext';
import Avatar from '../../components/Avatar';
import MessageBubble from '../../components/MessageBubble';
import OfflineBanner from '../../components/OfflineBanner';

export default function ChatRoomScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const {
    theme,
    contacts,
    messages,
    sendMessage,
    deviceOnline,
    simulatedOffline,
    isOnline,
    isSyncing,
    totalPendingCount,
    toggleSimulatedOffline,
  } = useChat();

  const [draft, setDraft] = useState('');
  const listRef = useRef(null);

  const contact = useMemo(
    () => contacts.find((c) => c.id === id),
    [contacts, id]
  );

  const chatMessages = useMemo(
    () => messages.filter((m) => m.contactId === id),
    [messages, id]
  );

  const handleSend = async () => {
    const trimmed = draft.trim();
    if (!trimmed || !contact) return;
    setDraft('');
    await sendMessage(contact.id, trimmed);
  };

  if (!contact) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.background }]}
      >
        <View style={styles.missingWrap}>
          <Text style={[styles.missingText, { color: theme.text }]}>
            Kontak tidak ditemukan.
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={[styles.backPill, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: theme.primaryText, fontWeight: '700' }}>
              Kembali ke Daftar Chat
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <View
        style={[
          styles.headerCard,
          {
            backgroundColor: theme.card,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: theme.inputBg }]}
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color={theme.text} />
        </Pressable>

        <Avatar
          name={contact.name}
          color={contact.avatarColor}
          size={42}
          isOnline={contact.lastSeen === 'Online'}
          borderColor={theme.card}
        />

        <View style={styles.headerInfo}>
          <Text style={[styles.contactName, { color: theme.text }]} numberOfLines={1}>
            {contact.name}
          </Text>
          <Text
            style={[styles.contactSub, { color: theme.textSecondary }]}
            numberOfLines={1}
          >
            {contact.role} • {contact.lastSeen}
          </Text>
        </View>

        <Pressable
          onPress={toggleSimulatedOffline}
          style={[
            styles.netPill,
            {
              backgroundColor: isOnline ? theme.onlineBg : theme.pendingBg,
              borderColor: isOnline ? theme.onlineBorder : theme.pendingBorder,
            },
          ]}
          accessibilityLabel="Toggle simulasi offline"
        >
          <Ionicons
            name={isOnline ? 'wifi' : 'cloud-offline-outline'}
            size={14}
            color={isOnline ? theme.onlineText : theme.pendingText}
          />
          <Text
            style={[
              styles.netPillText,
              { color: isOnline ? theme.onlineText : theme.pendingText },
            ]}
          >
            {isOnline ? 'Online' : 'Offline'}
          </Text>
        </Pressable>
      </View>

      <OfflineBanner
        theme={theme}
        isOnline={isOnline}
        deviceOnline={deviceOnline}
        simulatedOffline={simulatedOffline}
        isSyncing={isSyncing}
        pendingCount={totalPendingCount}
        onToggleSimulatedOffline={toggleSimulatedOffline}
        topMargin={8}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 4 : 0}
      >
        <FlatList
          ref={listRef}
          data={chatMessages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: true })
          }
          renderItem={({ item }) => (
            <MessageBubble message={item} theme={theme} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <View
                style={[styles.emptyIconCircle, { backgroundColor: theme.primarySoft }]}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={28} color={theme.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                Mulai percakapan dengan {contact.name}
              </Text>
              <Text style={[styles.emptyHint, { color: theme.textSecondary }]}>
                Kirim pesan di bawah untuk melihat bubble chat, jam, dan status pending.
              </Text>
            </View>
          }
        />

        <View
          style={[
            styles.inputBarWrap,
            {
              backgroundColor: theme.card,
              borderTopColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.inputPill,
              {
                backgroundColor: theme.inputBg,
                borderColor: theme.border,
              },
            ]}
          >
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Tulis pesan..."
              placeholderTextColor={theme.textMuted}
              multiline
              maxLength={1000}
              style={[styles.textInput, { color: theme.text }]}
            />
          </View>

          <Pressable
            onPress={handleSend}
            disabled={!draft.trim()}
            style={({ pressed }) => [
              styles.sendBtn,
              {
                backgroundColor: draft.trim() ? theme.primary : theme.textMuted,
                transform: [{ scale: pressed && draft.trim() ? 0.92 : 1 }],
              },
            ]}
            accessibilityLabel="Kirim pesan"
          >
            <Ionicons name="send" size={18} color={theme.primaryText} />
          </Pressable>
        </View>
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
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16.5,
    fontWeight: '700',
  },
  contactSub: {
    fontSize: 12,
    marginTop: 2,
  },
  netPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  netPillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 14,
    flexGrow: 1,
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 60,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 13.5,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  inputBarWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 10,
  },
  inputPill: {
    flex: 1,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
    maxHeight: 110,
  },
  textInput: {
    fontSize: 15,
    lineHeight: 20,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 14,
  },
  missingText: {
    fontSize: 16,
    fontWeight: '600',
  },
  backPill: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
  },
});
