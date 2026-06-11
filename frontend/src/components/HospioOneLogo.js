/**
 * HospioOneLogo — renders the actual logo PNG or a fallback vector version.
 *
 * Usage:
 *   import HospioOneLogo from '../components/HospioOneLogo';
 *   <HospioOneLogo size={80} />              // square with glow
 *   <HospioOneLogo size={40} noGlow />       // header size, no glow
 */

import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Colors } from '../theme';

// The logo lives at assets/hospioonelogo.png in your project root.
// Make sure you've placed the image there. Expo resolves require() at build time.
const LOGO = require('../../assets/hospioonelogo.png');

export default function HospioOneLogo({ size = 80, noGlow = false, style }) {
  return (
    <View style={[styles.wrap, noGlow && styles.noGlowWrap, { width: size, height: size }, style]}>
      {!noGlow && <View style={[styles.glow, { width: size * 1.3, height: size * 1.3, borderRadius: size * 0.65 }]} />}
      <Image
        source={LOGO}
        style={{ width: size, height: size, resizeMode: 'contain' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  noGlowWrap: {},
  glow: {
    position: 'absolute',
    backgroundColor: Colors.cyan + '22',
    shadowColor: Colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 0,
  },
});
