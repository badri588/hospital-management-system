// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View, Text, TextInput, TouchableOpacity, StyleSheet,
//   KeyboardAvoidingView, Platform, Alert, ScrollView,
//   Animated, Image,
// } from 'react-native';
// import { useAuth } from '../../context/AuthContext';
// import { Colors } from '../../theme';

// const LOGO = require('../../assets/hospioonelogo.png');

// const DEMO_CREDENTIALS = {
//   email: 'admin@gmail.com',
//   password: 'admin123',
//   hospitalName: 'City General Hospital',
// };

// export default function LoginScreen({ navigation }) {
//   const { login } = useAuth();
//   const [email, setEmail]               = useState('');
//   const [password, setPassword]         = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading]           = useState(false);

//   // Animation refs
//   const logoAnim  = useRef(new Animated.Value(0)).current;
//   const cardAnim  = useRef(new Animated.Value(0)).current;
//   const cardTransY = useRef(new Animated.Value(40)).current;
//   const pulseAnim = useRef(new Animated.Value(1)).current;

//   useEffect(() => {
//     // Logo drops in
//     Animated.spring(logoAnim, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }).start();
//     // Card slides up
//     Animated.parallel([
//       Animated.timing(cardAnim,   { toValue: 1, duration: 600, delay: 300, useNativeDriver: true }),
//       Animated.timing(cardTransY, { toValue: 0, duration: 600, delay: 300, useNativeDriver: true }),
//     ]).start();
//     // Logo pulse
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulseAnim, { toValue: 1.06, duration: 1400, useNativeDriver: true }),
//         Animated.timing(pulseAnim, { toValue: 1,    duration: 1400, useNativeDriver: true }),
//       ])
//     ).start();
//   }, []);

//   const handleLogin = () => {
//     if (!email || !password) {
//       Alert.alert('Missing Fields', 'Please enter your email and password.');
//       return;
//     }
//     setLoading(true);
//     setTimeout(() => {
//       setLoading(false);
//       if (
//         email.trim().toLowerCase() === DEMO_CREDENTIALS.email &&
//         password === DEMO_CREDENTIALS.password
//       ) {
//         login({ email: email.trim(), hospitalName: DEMO_CREDENTIALS.hospitalName });
//       } else {
//         Alert.alert('Login Failed', 'Invalid email or password.\n\nDemo: admin@.com / admin123');
//       }
//     }, 800);
//   };

//   return (
//     <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
//       <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

//         {/* Background decoration circles */}
//         <View style={styles.bgCircle1} />
//         <View style={styles.bgCircle2} />

//         {/* Header — logo + app name */}
//         <Animated.View style={[styles.header, {
//           opacity: logoAnim,
//           transform: [{ scale: Animated.multiply(logoAnim, pulseAnim) }],
//         }]}>
//           <Image source={LOGO} style={styles.logoImg} />
//           <View style={styles.taglineRow}>
//             <View style={styles.tagLeft} />
//             <Text style={styles.tagline}>Complete Smart Hospital Management</Text>
//             <View style={styles.tagRight} />
//           </View>
//         </Animated.View>

//         {/* Login Card */}
//         <Animated.View style={[styles.card, {
//           opacity: cardAnim,
//           transform: [{ translateY: cardTransY }],
//         }]}>
//           <Text style={styles.cardTitle}>Welcome Back 👋</Text>
//           <Text style={styles.cardSubtitle}>Sign in to your hospital account</Text>

//           {/* Demo hint */}
//           <View style={styles.demoBanner}>
//             <Text style={styles.demoText}>🔑  Demo: admin@gmail.com  /  admin123</Text>
//           </View>

//           {/* Email */}
//           <Text style={styles.label}>📧  Email Address</Text>
//           <TextInput
//             style={styles.input}
//             placeholder=""
//             placeholderTextColor="#aaa"
//             keyboardType="email-address"
//             autoCapitalize="none"
//             value={email}
//             onChangeText={setEmail}
//           />

//           {/* Password */}
//           <Text style={styles.label}>🔒  Password</Text>
//           <View style={styles.passwordRow}>
//             <TextInput
//               style={[styles.input, { flex: 1, borderWidth: 0, marginBottom: 0 }]}
//               placeholder="Enter your password"
//               placeholderTextColor="#aaa"
//               secureTextEntry={!showPassword}
//               value={password}
//               onChangeText={setPassword}
//             />
//             <TouchableOpacity onPress={() => setShowPassword(p => !p)} style={styles.eyeBtn}>
//               <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
//             </TouchableOpacity>
//           </View>

//           <TouchableOpacity style={styles.forgotBtn}>
//             <Text style={styles.forgotText}>Forgot Password?</Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
//             onPress={handleLogin}
//             disabled={loading}
//             activeOpacity={0.85}
//           >
//             <Text style={styles.loginBtnText}>{loading ? 'Signing In...' : 'Sign In  →'}</Text>
//           </TouchableOpacity>

//           <View style={styles.registerRow}>
//             <Text style={styles.registerText}>New hospital? </Text>
//             <TouchableOpacity onPress={() => navigation.navigate('CreateAccount')}>
//               <Text style={styles.registerLink}>Create Account</Text>
//             </TouchableOpacity>
//           </View>
//         </Animated.View>

//         <Text style={styles.footer}>© 2026 HospioOne. All rights reserved.</Text>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: Colors.primaryDark },
//   content:   { paddingBottom: 40 },

//   // BG deco
//   bgCircle1: {
//     position: 'absolute', width: 340, height: 340, borderRadius: 170,
//     backgroundColor: Colors.primary + '15', top: -80, right: -80,
//   },
//   bgCircle2: {
//     position: 'absolute', width: 240, height: 240, borderRadius: 120,
//     backgroundColor: Colors.cyan + '10', bottom: 80, left: -60,
//   },

//   // Header
//   header:     { alignItems: 'center', paddingTop: 72, paddingBottom: 24, paddingHorizontal: 28 },
//   logoImg:    { width: 180, height: 100, resizeMode: 'contain', marginBottom: 16 },
//   taglineRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
//   tagLeft:    { flex: 1, height: 1.5, backgroundColor: Colors.primary, borderRadius: 1 },
//   tagRight:   { flex: 1, height: 1.5, backgroundColor: Colors.cyan,    borderRadius: 1 },
//   tagline: {
//     color: 'rgba(255,255,255,0.5)', fontSize: 10,
//     marginHorizontal: 10, fontWeight: '600', letterSpacing: 0.4,
//   },

//   // Card
//   card: {
//     backgroundColor: '#fff',
//     marginHorizontal: 20, borderRadius: 24, padding: 24,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 10 },
//     shadowOpacity: 0.2, shadowRadius: 28, elevation: 12,
//   },
//   cardTitle:    { fontSize: 22, fontWeight: '800', color: Colors.primaryDark, marginBottom: 4 },
//   cardSubtitle: { fontSize: 13, color: Colors.textSecondary, marginBottom: 18 },

//   demoBanner: {
//     backgroundColor: '#EFF6FF', borderRadius: 10, padding: 10, marginBottom: 6,
//     borderLeftWidth: 4, borderLeftColor: Colors.cyan,
//   },
//   demoText: { fontSize: 12, color: Colors.primary, fontWeight: '600' },

//   label: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 6, marginTop: 14 },
//   input: {
//     backgroundColor: '#F2F5FF', borderRadius: 12,
//     paddingHorizontal: 14, paddingVertical: 12,
//     fontSize: 14, color: Colors.textPrimary,
//     borderWidth: 1, borderColor: Colors.border, marginBottom: 2,
//   },
//   passwordRow: {
//     flexDirection: 'row', alignItems: 'center',
//     backgroundColor: '#F2F5FF', borderRadius: 12, borderWidth: 1, borderColor: Colors.border,
//   },
//   eyeBtn:  { paddingHorizontal: 14 },
//   eyeIcon: { fontSize: 18 },

//   forgotBtn:  { alignSelf: 'flex-end', marginTop: 10 },
//   forgotText: { fontSize: 13, color: Colors.primary, fontWeight: '600' },

//   loginBtn: {
//     marginTop: 22, backgroundColor: Colors.primary,
//     borderRadius: 14, paddingVertical: 15, alignItems: 'center',
//     shadowColor: Colors.primary,
//     shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 5,
//   },
//   loginBtnDisabled: { opacity: 0.7 },
//   loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

//   registerRow:  { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
//   registerText: { fontSize: 14, color: Colors.textSecondary },
//   registerLink: { fontSize: 14, fontWeight: '700', color: Colors.primary },

//   footer: { textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 11, marginTop: 26 },
// });







import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  Animated,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../theme';
import { authApi } from '../../api/authApi';

const LOGO = require('../../assets/hospioonelogo.png');

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const logoAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  const cardTransY = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(logoAnim, {
      toValue: 1,
      friction: 5,
      tension: 70,
      useNativeDriver: true,
    }).start();

    Animated.parallel([
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 600,
        delay: 300,
        useNativeDriver: true,
      }),
      Animated.timing(cardTransY, {
        toValue: 0,
        duration: 600,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [cardAnim, cardTransY, logoAnim, pulseAnim]);

  const validateLogin = () => {
    const nextErrors = {};

    if (!identifier.trim()) {
      nextErrors.identifier = 'Email or mobile number is required';
    }

    if (!password) {
      nextErrors.password = 'Password is required';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateLogin()) return;

    try {
      setLoading(true);

      const response = await authApi.login(identifier.trim(), password);

      login(response.user, response.token);
    } catch (error) {
      const message = (error?.message || 'Invalid login details').toLowerCase();

      if (message.includes('invalid email/mobile or password')) {
        setErrors((prev) => ({
          ...prev,
          password: 'Your password is wrong',
        }));
      } else if (message.includes('register first') || message.includes('does not have an account')) {
        setErrors((prev) => ({
          ...prev,
          identifier: 'Your number does not have an account. Register first.',
        }));
      } else if (message.includes('password')) {
        setErrors((prev) => ({
          ...prev,
          password: 'Your password is wrong',
        }));
      } else if (message.includes('401')) {
        setErrors((prev) => ({
          ...prev,
          password: 'Your password is wrong',
        }));
      } else {
        Alert.alert('Login Failed', error.message || 'Invalid login details');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.bgCircle1} />
        <View style={styles.bgCircle2} />

        <Animated.View
          style={[
            styles.header,
            {
              opacity: logoAnim,
              transform: [{ scale: Animated.multiply(logoAnim, pulseAnim) }],
            },
          ]}
        >
          <Image source={LOGO} style={styles.logoImg} />

          <View style={styles.taglineRow}>
            <View style={styles.tagLeft} />
            <Text style={styles.tagline}>Complete Smart Hospital Management</Text>
            <View style={styles.tagRight} />
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.card,
            {
              opacity: cardAnim,
              transform: [{ translateY: cardTransY }],
            },
          ]}
        >
          <Text style={styles.cardTitle}>Welcome Back 👋</Text>
          <Text style={styles.cardSubtitle}>Sign in with email or mobile number</Text>

          <Text style={styles.label}>📧 Email / 📞 Mobile Number</Text>

          <TextInput
            style={[styles.input, errors.identifier && styles.errorBox]}
            placeholder="Enter email or mobile"
            placeholderTextColor="#aaa"
            autoCapitalize="none"
            value={identifier}
            onChangeText={(value) => {
              setIdentifier(value);
              setErrors((prev) => ({ ...prev, identifier: '' }));
            }}
          />

          {!!errors.identifier && (
            <Text style={styles.errorText}>{errors.identifier}</Text>
          )}

          <Text style={styles.label}>🔒 Password</Text>

          <View style={[styles.passwordRow, errors.password && styles.errorBox]}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor="#aaa"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setErrors((prev) => ({ ...prev, password: '' }));
              }}
            />

            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeBtn}
            >
              <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          {!!errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

          <TouchableOpacity
            style={styles.forgotBtn}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginBtnText}>Log In →</Text>
            )}
          </TouchableOpacity>

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>New hospital? </Text>

            <TouchableOpacity onPress={() => navigation.navigate('CreateAccount')}>
              <Text style={styles.registerLink}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Text style={styles.footer}>© 2026 HospioOne. All rights reserved.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.primaryDark },
  content: { paddingBottom: 40 },
  bgCircle1: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: Colors.primary + '15',
    top: -80,
    right: -80,
  },
  bgCircle2: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: Colors.cyan + '10',
    bottom: 80,
    left: -60,
  },
  header: {
    alignItems: 'center',
    paddingTop: 72,
    paddingBottom: 24,
    paddingHorizontal: 28,
  },
  logoImg: {
    width: 180,
    height: 100,
    resizeMode: 'contain',
    marginBottom: 16,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  tagLeft: {
    flex: 1,
    height: 1.5,
    backgroundColor: Colors.primary,
    borderRadius: 1,
  },
  tagRight: {
    flex: 1,
    height: 1.5,
    backgroundColor: Colors.cyan,
    borderRadius: 1,
  },
  tagline: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    marginHorizontal: 10,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
    elevation: 12,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primaryDark,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    backgroundColor: '#F2F5FF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  errorBox: {
    borderWidth: 1.5,
    borderColor: '#E53935',
  },
  errorText: {
    color: '#E53935',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F5FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  eyeBtn: {
    paddingHorizontal: 14,
  },
  eyeIcon: {
    fontSize: 18,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: 10,
  },
  forgotText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
  },
  loginBtn: {
    marginTop: 22,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  loginBtnDisabled: {
    opacity: 0.7,
  },
  loginBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  registerText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  registerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  footer: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.3)',
    fontSize: 11,
    marginTop: 26,
  },
});
