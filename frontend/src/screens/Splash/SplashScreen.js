

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { Colors } from '../../theme';

const { width } = Dimensions.get('window');

export default function SplashScreen({ onFinish }) {
  const nameOpacity = useRef(new Animated.Value(0)).current;
  const nameTransY = useRef(new Animated.Value(30)).current;
  const tagOpacity = useRef(new Animated.Value(0)).current;
  const barWidth = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(250),
      Animated.parallel([
        Animated.timing(nameOpacity, {
          toValue: 1,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(nameTransY, {
          toValue: 0,
          duration: 650,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(tagOpacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(barWidth, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: false,
      }),
      Animated.delay(300),
    ]).start(() => {
      if (onFinish) onFinish();
    });

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.03,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={Colors.primaryDark || '#0D1B6E'} barStyle="light-content" />

      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />
      <View style={styles.bgCircle3} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: nameOpacity,
            transform: [{ translateY: nameTransY }, { scale: pulseAnim }],
          },
        ]}
      >
        <Text style={styles.appName}>
          <Text style={styles.appNameBlue}>Hospio</Text>
          <Text style={styles.appNameTeal}>One</Text>
        </Text>
      </Animated.View>

      <Animated.View style={[styles.tagWrap, { opacity: tagOpacity }]}>
        <View style={styles.taglineRow}>
          <View style={styles.tagLineLeft} />
          <Text style={styles.tagline}>Complete Smart Hospital Management</Text>
          <View style={styles.tagLineRight} />
        </View>
      </Animated.View>

      <View style={styles.barTrack}>
        <Animated.View
          style={[
            styles.barFill,
            {
              width: barWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>

      <Text style={styles.version}>v2.0 • Powered by HospioOne</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primaryDark || '#0D1B6E',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  bgCircle1: {
    position: 'absolute',
    width: width * 1.1,
    height: width * 1.1,
    borderRadius: width,
    backgroundColor: '#1772E518',
    top: -120,
    right: -140,
  },

  bgCircle2: {
    position: 'absolute',
    width: width * 0.85,
    height: width * 0.85,
    borderRadius: width,
    backgroundColor: '#06B6D414',
    bottom: -100,
    left: -120,
  },

  bgCircle3: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 1,
    borderColor: 'rgba(6,182,212,0.22)',
  },

  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  appName: {
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: -1.3,
  },

  appNameBlue: {
    color: '#FFFFFF',
  },

  appNameTeal: {
    color: '#06B6D4',
  },

  tagWrap: {
    alignItems: 'center',
    marginTop: 12,
  },

  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  tagLineLeft: {
    width: 44,
    height: 1.5,
    backgroundColor: '#1772E5',
    borderRadius: 2,
  },

  tagLineRight: {
    width: 44,
    height: 1.5,
    backgroundColor: '#06B6D4',
    borderRadius: 2,
  },

  tagline: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 11,
    marginHorizontal: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  barTrack: {
    width: 210,
    height: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.13)',
    marginTop: 52,
    overflow: 'hidden',
  },

  barFill: {
    height: 4,
    borderRadius: 4,
    backgroundColor: '#06B6D4',
  },

  version: {
    marginTop: 16,
    color: 'rgba(255,255,255,0.36)',
    fontSize: 11,
    fontWeight: '600',
  },
});





















// import React, { useEffect, useRef } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Animated,
//   Dimensions,
//   StatusBar,
//   Image,
// } from 'react-native';
// import { Colors } from '../../theme';

// const { width, height } = Dimensions.get('window');

// export default function SplashScreen({ onFinish }) {
//   const logoScale = useRef(new Animated.Value(0)).current;
//   const logoOpacity = useRef(new Animated.Value(0)).current;
//   const nameOpacity = useRef(new Animated.Value(0)).current;
//   const nameTransY = useRef(new Animated.Value(25)).current;
//   const tagOpacity = useRef(new Animated.Value(0)).current;
//   const barWidth = useRef(new Animated.Value(0)).current;
//   const pulseAnim = useRef(new Animated.Value(1)).current;
//   const ring1Scale = useRef(new Animated.Value(0.6)).current;
//   const ring1Opacity = useRef(new Animated.Value(0.8)).current;
//   const ring2Scale = useRef(new Animated.Value(0.6)).current;
//   const ring2Opacity = useRef(new Animated.Value(0.8)).current;

//   useEffect(() => {
//     const ripple = (scale, opacity, delay) =>
//       Animated.loop(
//         Animated.sequence([
//           Animated.delay(delay),
//           Animated.parallel([
//             Animated.timing(scale, {
//               toValue: 2.2,
//               duration: 1600,
//               useNativeDriver: true,
//             }),
//             Animated.timing(opacity, {
//               toValue: 0,
//               duration: 1600,
//               useNativeDriver: true,
//             }),
//           ]),
//           Animated.parallel([
//             Animated.timing(scale, {
//               toValue: 0.6,
//               duration: 0,
//               useNativeDriver: true,
//             }),
//             Animated.timing(opacity, {
//               toValue: 0.8,
//               duration: 0,
//               useNativeDriver: true,
//             }),
//           ]),
//         ])
//       );

//     ripple(ring1Scale, ring1Opacity, 0).start();
//     ripple(ring2Scale, ring2Opacity, 800).start();

//     Animated.sequence([
//       Animated.delay(200),
//       Animated.parallel([
//         Animated.spring(logoScale, {
//           toValue: 1,
//           friction: 5,
//           tension: 80,
//           useNativeDriver: true,
//         }),
//         Animated.timing(logoOpacity, {
//           toValue: 1,
//           duration: 500,
//           useNativeDriver: true,
//         }),
//       ]),
//       Animated.delay(200),
//       Animated.parallel([
//         Animated.timing(nameOpacity, {
//           toValue: 1,
//           duration: 500,
//           useNativeDriver: true,
//         }),
//         Animated.timing(nameTransY, {
//           toValue: 0,
//           duration: 500,
//           useNativeDriver: true,
//         }),
//       ]),
//       Animated.timing(tagOpacity, {
//         toValue: 1,
//         duration: 400,
//         useNativeDriver: true,
//       }),
//       Animated.timing(barWidth, {
//         toValue: 1,
//         duration: 1200,
//         useNativeDriver: false,
//       }),
//       Animated.delay(300),
//     ]).start(() => {
//       if (onFinish) onFinish();
//     });

//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulseAnim, {
//           toValue: 1.04,
//           duration: 900,
//           useNativeDriver: true,
//         }),
//         Animated.timing(pulseAnim, {
//           toValue: 1,
//           duration: 900,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   }, []);

//   return (
//     <View style={styles.container}>
//       <StatusBar backgroundColor={Colors.primaryDark || '#0D1B6E'} barStyle="light-content" />

//       <View style={styles.bgCircle1} />
//       <View style={styles.bgCircle2} />

//       <Animated.View
//         style={[
//           styles.rippleRing,
//           {
//             transform: [{ scale: ring1Scale }],
//             opacity: ring1Opacity,
//           },
//         ]}
//       />

//       <Animated.View
//         style={[
//           styles.rippleRing,
//           styles.rippleRing2,
//           {
//             transform: [{ scale: ring2Scale }],
//             opacity: ring2Opacity,
//           },
//         ]}
//       />

//       <Animated.View
//         style={[
//           styles.logoWrap,
//           {
//             opacity: logoOpacity,
//             transform: [{ scale: Animated.multiply(logoScale, pulseAnim) }],
//           },
//         ]}
//       >
//         <View style={styles.logoGlow} />

//         <Image
//           source={require('../../assets/hospioonelogo.png')}
//           style={styles.logoImage}
//           resizeMode="contain"
//         />
//       </Animated.View>

//       <Animated.View
//         style={[
//           styles.nameWrap,
//           {
//             opacity: nameOpacity,
//             transform: [{ translateY: nameTransY }],
//           },
//         ]}
//       >
//         <Text style={styles.appName}>
//           <Text style={styles.appNameBlue}>Hospio</Text>
//           <Text style={styles.appNameTeal}>One</Text>
//         </Text>
//       </Animated.View>

//       <Animated.View style={[styles.tagWrap, { opacity: tagOpacity }]}>
//         <View style={styles.taglineRow}>
//           <View style={styles.tagLineLeft} />
//           <Text style={styles.tagline}>Complete Smart Hospital Management</Text>
//           <View style={styles.tagLineRight} />
//         </View>
//       </Animated.View>

//       <View style={styles.barTrack}>
//         <Animated.View
//           style={[
//             styles.barFill,
//             {
//               width: barWidth.interpolate({
//                 inputRange: [0, 1],
//                 outputRange: ['0%', '100%'],
//               }),
//             },
//           ]}
//         />
//       </View>

//       <Text style={styles.version}>v2.0 • Powered by HospioOne</Text>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: Colors.primaryDark || '#0D1B6E',
//     alignItems: 'center',
//     justifyContent: 'center',
//     overflow: 'hidden',
//   },

//   bgCircle1: {
//     position: 'absolute',
//     width: width * 0.95,
//     height: width * 0.95,
//     borderRadius: width,
//     backgroundColor: '#1772E518',
//     top: -90,
//     right: -120,
//   },

//   bgCircle2: {
//     position: 'absolute',
//     width: width * 0.75,
//     height: width * 0.75,
//     borderRadius: width,
//     backgroundColor: '#06B6D412',
//     bottom: -70,
//     left: -90,
//   },

//   rippleRing: {
//     position: 'absolute',
//     width: 210,
//     height: 210,
//     borderRadius: 105,
//     borderWidth: 2,
//     borderColor: '#06B6D450',
//   },

//   rippleRing2: {
//     borderColor: '#1772E550',
//   },

//   logoWrap: {
//     width: 230,
//     height: 180,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },

//   logoGlow: {
//     position: 'absolute',
//     width: 170,
//     height: 170,
//     borderRadius: 85,
//     backgroundColor: '#06B6D426',
//     shadowColor: '#06B6D4',
//     shadowOffset: { width: 0, height: 0 },
//     shadowOpacity: 0.8,
//     shadowRadius: 28,
//   },

//   logoImage: {
//     width: 230,
//     height: 170,
//   },

//   nameWrap: {
//     alignItems: 'center',
//     marginTop: 16,
//   },

//   appName: {
//     fontSize: 42,
//     fontWeight: '900',
//     letterSpacing: -1,
//   },

//   appNameBlue: {
//     color: '#FFFFFF',
//   },

//   appNameTeal: {
//     color: '#06B6D4',
//   },

//   tagWrap: {
//     alignItems: 'center',
//     marginTop: 10,
//   },

//   taglineRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 28,
//   },

//   tagLineLeft: {
//     width: 42,
//     height: 1.5,
//     backgroundColor: '#1772E5',
//     borderRadius: 2,
//   },

//   tagLineRight: {
//     width: 42,
//     height: 1.5,
//     backgroundColor: '#06B6D4',
//     borderRadius: 2,
//   },

//   tagline: {
//     color: 'rgba(255,255,255,0.62)',
//     fontSize: 11,
//     marginHorizontal: 10,
//     fontWeight: '600',
//     letterSpacing: 0.3,
//   },

//   barTrack: {
//     width: 210,
//     height: 4,
//     borderRadius: 4,
//     backgroundColor: 'rgba(255,255,255,0.12)',
//     marginTop: 50,
//     overflow: 'hidden',
//   },

//   barFill: {
//     height: 4,
//     borderRadius: 4,
//     backgroundColor: '#06B6D4',
//   },

//   version: {
//     marginTop: 16,
//     color: 'rgba(255,255,255,0.35)',
//     fontSize: 11,
//     fontWeight: '600',
//   },
// });
