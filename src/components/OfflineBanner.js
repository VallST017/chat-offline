import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function OfflineBanner({
  theme,
  isOnline,
  deviceOnline,
  simulatedOffline,
  isSyncing,
  pendingCount,
  onToggleSimulatedOffline,
  topMargin = 0,
}) {
  const visible = !isOnline || isSyncing;
  const [animValue] = useState(() => new Animated.Value(visible ? 1 : 0));

  useEffect(() => {
    Animated.timing(animValue, {
      toValue: visible ? 1 : 0,
      duration: 220,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [visible, animValue]);

  if (!visible) return null;

  const isOffline = !isOnline;
  const bgColor = isOffline ? theme.offlineBg : theme.syncBg;
  const borderColor = isOffline ? theme.offlineBorder : theme.syncBorder;
  const titleColor = isOffline ? theme.offlineTitle : theme.syncTitle;
  const subColor = isOffline ? theme.offlineSub : theme.syncSub;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          marginTop: topMargin,
          opacity: animValue,
          transform: [
            {
              translateY: animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [-8, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={[styles.banner, { backgroundColor: bgColor, borderColor }]}>
        <View style={styles.leftContent}>
          {isOffline ? (
            <View style={[styles.iconBadge, { backgroundColor: theme.offlineIconBg }]}>
              <Ionicons name="cloud-offline-outline" size={18} color={titleColor} />
            </View>
          ) : (
            <ActivityIndicator size="small" color={titleColor} />
          )}

          <View style={styles.textCol}>
            <Text style={[styles.title, { color: titleColor }]}>
              {isOffline ? 'Mode Offline' : 'Menyinkronkan Pesan...'}
            </Text>
            <Text style={[styles.subtitle, { color: subColor }]} numberOfLines={2}>
              {isOffline
                ? !deviceOnline
                  ? 'Jaringan perangkat terputus • Pesan baru disimpan sebagai Pending'
                  : 'Simulasi uji offline aktif • Pesan ditahan sebagai Pending'
                : `Mengirim ${pendingCount} pesan pending ke server simulasi`}
            </Text>
          </View>
        </View>

        {isOffline && simulatedOffline && deviceOnline ? (
          <Pressable
            onPress={onToggleSimulatedOffline}
            style={[styles.actionChip, { backgroundColor: theme.card, borderColor }]}
          >
            <Text style={[styles.actionChipText, { color: titleColor }]}>Online-kan</Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 11.5,
    marginTop: 2,
    lineHeight: 16,
  },
  actionChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
