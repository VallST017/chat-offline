import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getInitials } from '../data/mockData';

export default function Avatar({ name, color = '#1D4ED8', size = 50, isOnline = false, borderColor = '#FFFFFF' }) {
  const fontSize = Math.round(size * 0.36);
  const dotSize = Math.max(10, Math.round(size * 0.24));

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.36),
          backgroundColor: color,
        },
      ]}
    >
      <Text style={[styles.initials, { fontSize }]}>{getInitials(name)}</Text>
      {isOnline ? (
        <View
          style={[
            styles.onlineDot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              borderColor,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  onlineDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    backgroundColor: '#22C55E',
    borderWidth: 2,
  },
});
