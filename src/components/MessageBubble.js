import React, { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatTime } from '../data/mockData';

export default function MessageBubble({ message, theme }) {
  const isMe = message.sender === 'me';
  const isPending = message.status === 'pending';

  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(10));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: Platform.OS !== 'web',
        speed: 18,
        bounciness: 5,
      }),
    ]).start();
  }, [opacity, translateY]);

  return (
    <Animated.View
      style={[
        styles.row,
        isMe ? styles.rowRight : styles.rowLeft,
        { opacity, transform: [{ translateY }] },
      ]}
    >
      <View
        style={[
          styles.bubble,
          isMe
            ? [
                styles.bubbleMe,
                {
                  backgroundColor: theme.primary,
                  shadowColor: theme.primary,
                },
              ]
            : [
                styles.bubbleOther,
                {
                  backgroundColor: theme.bubbleOther,
                  borderColor: theme.bubbleOtherBorder,
                  shadowColor: theme.shadow,
                },
              ],
        ]}
      >
        <Text
          style={[
            styles.messageText,
            { color: isMe ? theme.primaryText : theme.text },
          ]}
        >
          {message.text}
        </Text>

        <View style={styles.metaRow}>
          <Text
            style={[
              styles.timeText,
              {
                color: isMe
                  ? theme.mode === 'dark'
                    ? 'rgba(11, 17, 32, 0.72)'
                    : 'rgba(255, 255, 255, 0.78)'
                  : theme.textMuted,
              },
            ]}
          >
            {formatTime(message.createdAt)}
          </Text>

          {isMe ? (
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: isPending
                    ? theme.mode === 'dark'
                      ? '#FEF3C7'
                      : 'rgba(245, 158, 11, 0.25)'
                    : theme.mode === 'dark'
                    ? 'rgba(11, 17, 32, 0.14)'
                    : 'rgba(255, 255, 255, 0.18)',
                },
              ]}
            >
              <Ionicons
                name={isPending ? 'time-outline' : 'checkmark-done'}
                size={12}
                color={
                  isPending
                    ? theme.mode === 'dark'
                      ? '#92400E'
                      : '#FEF08A'
                    : theme.mode === 'dark'
                    ? '#0B1120'
                    : '#FFFFFF'
                }
              />
              <Text
                style={[
                  styles.statusLabel,
                  {
                    color: isPending
                      ? theme.mode === 'dark'
                        ? '#92400E'
                        : '#FEF08A'
                      : theme.mode === 'dark'
                      ? '#0B1120'
                      : '#FFFFFF',
                  },
                ]}
              >
                {isPending ? 'Pending' : 'Sent'}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 12,
    flexDirection: 'row',
  },
  rowRight: {
    justifyContent: 'flex-end',
  },
  rowLeft: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 15,
    paddingTop: 11,
    paddingBottom: 9,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 1,
  },
  bubbleMe: {
    borderBottomRightRadius: 6,
  },
  bubbleOther: {
    borderBottomLeftRadius: 6,
    borderWidth: 1,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 6,
    gap: 6,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  statusLabel: {
    fontSize: 10.5,
    fontWeight: '700',
  },
});
