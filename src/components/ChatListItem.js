import React, { useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from './Avatar';
import { formatTime } from '../data/mockData';

export default function ChatListItem({ item, theme, onPress }) {
  const [scale] = useState(() => new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.98,
      useNativeDriver: Platform.OS !== 'web',
      speed: 30,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: Platform.OS !== 'web',
      speed: 25,
      bounciness: 6,
    }).start();
  };

  const isOnline = item.lastSeen === 'Online';
  const lastMsg = item.lastMessage;
  const previewText = lastMsg ? lastMsg.text : item.role || 'Belum ada pesan';

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            shadowColor: theme.shadow,
          },
        ]}
      >
        <Avatar
          name={item.name}
          color={item.avatarColor}
          size={52}
          isOnline={isOnline}
          borderColor={theme.card}
        />

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={[styles.time, { color: theme.textMuted }]}>
              {lastMsg ? formatTime(lastMsg.createdAt) : 'Baru'}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.previewWrap}>
              {lastMsg && lastMsg.sender === 'me' ? (
                <Ionicons
                  name={lastMsg.status === 'pending' ? 'time-outline' : 'checkmark-done'}
                  size={15}
                  color={lastMsg.status === 'pending' ? theme.pendingText : theme.primary}
                  style={styles.statusIcon}
                />
              ) : null}
              <Text
                style={[styles.preview, { color: theme.textSecondary }]}
                numberOfLines={1}
              >
                {previewText}
              </Text>
            </View>

            {item.pendingCount > 0 ? (
              <View style={[styles.pendingBadge, { backgroundColor: theme.pendingBg }]}>
                <Ionicons name="time-outline" size={11} color={theme.pendingText} />
                <Text style={[styles.pendingText, { color: theme.pendingText }]}>
                  {item.pendingCount}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  content: {
    flex: 1,
    marginLeft: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  statusIcon: {
    marginRight: 4,
  },
  preview: {
    fontSize: 13.5,
    flex: 1,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pendingText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
