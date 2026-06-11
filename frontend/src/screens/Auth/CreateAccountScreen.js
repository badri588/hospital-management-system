// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View, Text, TextInput, TouchableOpacity, StyleSheet,
//   ScrollView, KeyboardAvoidingView, Platform, Alert,
//   Animated, Image,
// } from 'react-native';
// import { Colors } from '../../theme';

// const LOGO = require('../../assets/hospioonelogo.png');

// export default function CreateAccountScreen({ navigation }) {
//   const [form, setForm] = useState({
//     hospitalName: '', email: '', phone: '', address: '',
//     password: '', confirmPassword: '',
//   });
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirm, setShowConfirm]   = useState(false);

//   // Animations
//   const logoAnim = useRef(new Animated.Value(0)).current;
//   const cardAnim = useRef(new Animated.Value(0)).current;
//   const cardTransY = useRef(new Animated.Value(50)).current;

//   useEffect(() => {
//     Animated.parallel([
//       Animated.spring(logoAnim, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }),
//       Animated.sequence([
//         Animated.delay(300),
//         Animated.parallel([
//           Animated.timing(cardAnim,   { toValue: 1, duration: 500, useNativeDriver: true }),
//           Animated.timing(cardTransY, { toValue: 0, duration: 500, useNativeDriver: true }),
//         ]),
//       ]),
//     ]).start();
//   }, []);

//   const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

//   const handleRegister = () => {
//     const { hospitalName, email, phone, address, password, confirmPassword } = form;
//     if (!hospitalName || !email || !phone || !address || !password || !confirmPassword) {
//       Alert.alert('Missing Fields', 'Please fill in all fields.'); return;
//     }
//     if (password !== confirmPassword) {
//       Alert.alert('Password Mismatch', 'Passwords do not match.'); return;
//     }
//     if (password.length < 6) {
//       Alert.alert('Weak Password', 'Password must be at least 6 characters.'); return;
//     }
//     Alert.alert('Account Created!', `Welcome, ${hospitalName}!\nYou can now log in with your credentials.`, [
//       { text: 'Go to Login', onPress: () => navigation.navigate('Login') },
//     ]);
//   };

//   return (
//     <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
//       <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

//         {/* BG decoration */}
//         <View style={styles.bgCircle1} />
//         <View style={styles.bgCircle2} />

//         {/* Header */}
//         <Animated.View style={[styles.header, { opacity: logoAnim, transform: [{ scale: logoAnim }] }]}>
//           <Image source={LOGO} style={styles.logoImg} />
//           <View style={styles.taglineRow}>
//             <View style={styles.tagLeft} />
//             <Text style={styles.tagline}>Register Your Hospital</Text>
//             <View style={styles.tagRight} />
//           </View>
//         </Animated.View>

//         {/* Card */}
//         <Animated.View style={[styles.card, { opacity: cardAnim, transform: [{ translateY: cardTransY }] }]}>
//           <Text style={styles.cardTitle}>Create Hospital Account</Text>
//           <Text style={styles.cardSubtitle}>Register your hospital to get started</Text>

//           <Field label="Hospital Name"    placeholder="e.g. City General Hospital" value={form.hospitalName}    onChangeText={v => handleChange('hospitalName', v)}    icon="ðŸ¥" />
//           <Field label="Email Address"    placeholder="admin@hospital.com"          value={form.email}           onChangeText={v => handleChange('email', v)}            icon="ðŸ“§" keyboardType="email-address" autoCapitalize="none" />
//           <Field label="Phone Number"     placeholder="+91 XXXXX XXXXX"             value={form.phone}           onChangeText={v => handleChange('phone', v)}            icon="ðŸ“ž" keyboardType="phone-pad" />
//           <Field label="Hospital Address" placeholder="Full address"                value={form.address}         onChangeText={v => handleChange('address', v)}          icon="ðŸ“" multiline />

//           <Text style={styles.label}>ðŸ”’  Password</Text>
//           <View style={styles.passwordRow}>
//             <TextInput
//               style={[styles.input, { flex: 1 }]}
//               placeholder="Minimum 6 characters"
//               placeholderTextColor="#aaa"
//               secureTextEntry={!showPassword}
//               value={form.password}
//               onChangeText={v => handleChange('password', v)}
//             />
//             <TouchableOpacity onPress={() => setShowPassword(p => !p)} style={styles.eyeBtn}>
//               <Text style={styles.eyeIcon}>{showPassword ? 'ðŸ™ˆ' : 'ðŸ‘ï¸'}</Text>
//             </TouchableOpacity>
//           </View>

//           <Text style={styles.label}>ðŸ”’  Confirm Password</Text>
//           <View style={styles.passwordRow}>
//             <TextInput
//               style={[styles.input, { flex: 1 }]}
//               placeholder="Re-enter your password"
//               placeholderTextColor="#aaa"
//               secureTextEntry={!showConfirm}
//               value={form.confirmPassword}
//               onChangeText={v => handleChange('confirmPassword', v)}
//             />
//             <TouchableOpacity onPress={() => setShowConfirm(p => !p)} style={styles.eyeBtn}>
//               <Text style={styles.eyeIcon}>{showConfirm ? 'ðŸ™ˆ' : 'ðŸ‘ï¸'}</Text>
//             </TouchableOpacity>
//           </View>

//           <TouchableOpacity style={styles.registerBtn} onPress={handleRegister} activeOpacity={0.85}>
//             <Text style={styles.registerBtnText}>Create Account  â†’</Text>
//           </TouchableOpacity>

//           <View style={styles.loginRow}>
//             <Text style={styles.loginText}>Already have an account? </Text>
//             <TouchableOpacity onPress={() => navigation.navigate('Login')}>
//               <Text style={styles.loginLink}>Login</Text>
//             </TouchableOpacity>
//           </View>
//         </Animated.View>

//         <Text style={styles.footer}>Â© 2026 HospioOne. All rights reserved.</Text>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// function Field({ label, icon, multiline, ...rest }) {
//   return (
//     <>
//       <Text style={styles.label}>{icon}  {label}</Text>
//       <TextInput
//         style={[styles.input, multiline && { height: 72, textAlignVertical: 'top' }]}
//         placeholderTextColor="#aaa"
//         multiline={multiline}
//         {...rest}
//       />
//     </>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: Colors.primaryDark },
//   content:   { paddingBottom: 40 },

//   bgCircle1: {
//     position: 'absolute', width: 300, height: 300, borderRadius: 150,
//     backgroundColor: Colors.primary + '15', top: -60, right: -80,
//   },
//   bgCircle2: {
//     position: 'absolute', width: 200, height: 200, borderRadius: 100,
//     backgroundColor: Colors.cyan + '12', bottom: 100, left: -60,
//   },

//   header:     { alignItems: 'center', paddingTop: 60, paddingBottom: 20, paddingHorizontal: 28 },
//   logoImg:    { width: 160, height: 90, resizeMode: 'contain', marginBottom: 16,},
//   taglineRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
//   tagLeft:    { flex: 1, height: 1.5, backgroundColor: Colors.primary, borderRadius: 1 },
//   tagRight:   { flex: 1, height: 1.5, backgroundColor: Colors.cyan,    borderRadius: 1 },
//   tagline:    { color: 'rgba(255,255,255,0.5)', fontSize: 10, marginHorizontal: 10, fontWeight: '600', letterSpacing: 0.4 },

//   card: {
//     backgroundColor: '#fff', marginHorizontal: 20,
//     borderRadius: 24, padding: 24,
//     shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 0.18, shadowRadius: 22, elevation: 10,
//   },
//   cardTitle:    { fontSize: 20, fontWeight: '800', color: Colors.primaryDark, marginBottom: 4 },
//   cardSubtitle: { fontSize: 13, color: Colors.textSecondary, marginBottom: 18 },

//   label: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 6, marginTop: 14 },
//   input: {
//     backgroundColor: '#F2F5FF', borderRadius: 12,
//     paddingHorizontal: 14, paddingVertical: 12,
//     fontSize: 14, color: Colors.textPrimary,
//     borderWidth: 1, borderColor: Colors.border,
//   },
//   passwordRow: {
//     flexDirection: 'row', alignItems: 'center',
//     backgroundColor: '#F2F5FF', borderRadius: 12, borderWidth: 1, borderColor: Colors.border,
//   },
//   eyeBtn:  { paddingHorizontal: 14 },
//   eyeIcon: { fontSize: 18 },

//   registerBtn: {
//     marginTop: 24, backgroundColor: Colors.primary,
//     borderRadius: 14, paddingVertical: 15, alignItems: 'center',
//     shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.32, shadowRadius: 8, elevation: 5,
//   },
//   registerBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

//   loginRow:  { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
//   loginText: { fontSize: 14, color: Colors.textSecondary },
//   loginLink: { fontSize: 14, fontWeight: '700', color: Colors.primary },

//   footer: { textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 11, marginTop: 26 },
// });








import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  Image,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '../../theme';
import { authApi } from '../../api/authApi';

const LOGO = require('../../assets/hospioonelogo.png');

const initialForm = {
  hospitalName: '',
  email: '',
  phone: '',
  otp: '',
  password: '',
  confirmPassword: '',
};

const MAX_PHONE_LENGTH = 10;

export default function CreateAccountScreen({ navigation }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [otpSent, setOtpSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [successHospitalName, setSuccessHospitalName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const logoAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  const cardTransY = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoAnim, {
        toValue: 1,
        friction: 5,
        tension: 70,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(300),
        Animated.parallel([
          Animated.timing(cardAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(cardTransY, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  }, [cardAnim, cardTransY, logoAnim]);

  const handleChange = (field, value) => {
    let finalValue = value;
    const nextErrors = {};

    if (field === 'phone') {
      const digits = value.replace(/[^0-9]/g, '');
      finalValue = digits.slice(0, MAX_PHONE_LENGTH);
      setOtpSent(false);
      setPhoneVerified(false);

      if (digits.length > MAX_PHONE_LENGTH) {
        nextErrors.phone = 'Mobile number cannot exceed 10 digits';
      }
    }

    if (field === 'otp') {
      finalValue = value.replace(/[^0-9]/g, '').slice(0, 6);
    }

    setForm((prev) => ({
      ...prev,
      [field]: finalValue,
      ...(field === 'phone' ? { otp: '', password: '', confirmPassword: '' } : {}),
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: '',
      ...nextErrors,
    }));
  };

  const passwordValid = (value) => {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,15}$/.test(value);
  };

  const validateOtpDetails = () => {
    const nextErrors = {};

    if (!form.phone.trim()) {
      nextErrors.phone = 'Mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Enter valid 10 digit mobile number';
    }

    setErrors((prev) => ({
      ...prev,
      ...nextErrors,
    }));

    return Object.keys(nextErrors).length === 0;
  };

  const validateRegistrationDetails = () => {
    const nextErrors = {};

    if (!form.hospitalName.trim()) {
      nextErrors.hospitalName = 'Hospital name is required';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter valid email address';
    }

    if (!form.phone.trim()) {
      nextErrors.phone = 'Mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Enter valid 10 digit mobile number';
    }

    setErrors((prev) => ({
      ...prev,
      ...nextErrors,
    }));
    return Object.keys(nextErrors).length === 0;
  };

  const validatePassword = () => {
    const nextErrors = {};

    if (!form.password) {
      nextErrors.password = 'Password is required';
    } else if (!passwordValid(form.password)) {
      nextErrors.password = '8-15 chars with A-Z, a-z, number and special character';
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm password is required';
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors((prev) => ({
      ...prev,
      ...nextErrors,
    }));

    return Object.keys(nextErrors).length === 0;
  };

  const sendOtp = async () => {
    if (!validateOtpDetails()) return;

    try {
      setLoading(true);

      const response = await authApi.sendRegisterOtp(form.phone.trim());

      setOtpSent(true);
      setPhoneVerified(false);

      Alert.alert(
        'OTP Sent',
        response?.devOtp
          ? `OTP sent successfully.\nTesting OTP: ${response.devOtp}`
          : 'OTP sent successfully'
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'OTP sending failed');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!form.otp.trim()) {
      setErrors((prev) => ({ ...prev, otp: 'OTP is required' }));
      return;
    }

    if (!/^\d{4,6}$/.test(form.otp.trim())) {
      setErrors((prev) => ({ ...prev, otp: 'Enter valid OTP' }));
      return;
    }

    try {
      setLoading(true);

      await authApi.verifyRegisterOtp(form.phone.trim(), form.otp.trim());

      setPhoneVerified(true);
      setErrors((prev) => ({ ...prev, otp: '' }));

      Alert.alert('Verified', 'Mobile number verified successfully');
    } catch (error) {
      setPhoneVerified(false);
      Alert.alert('Error', error.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!validateRegistrationDetails()) return;

    if (!phoneVerified) {
      Alert.alert('Verification Required', 'Please verify mobile number using OTP');
      return;
    }

    if (!validatePassword()) return;

    try {
      setLoading(true);

      await authApi.register({
        hospitalName: form.hospitalName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });

      setSuccessHospitalName(form.hospitalName.trim());
      setSuccessVisible(true);
      setForm(initialForm);
      setErrors({});
      setOtpSent(false);
      setPhoneVerified(false);
    } catch (error) {
      Alert.alert('Error', error.message || 'Account creation failed');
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
              transform: [{ scale: logoAnim }],
            },
          ]}
        >
          <Image source={LOGO} style={styles.logoImg} />

          <View style={styles.taglineRow}>
            <View style={styles.tagLeft} />
            <Text style={styles.tagline}>Register Your Hospital</Text>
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
          <Text style={styles.cardTitle}>Create Hospital Account</Text>
          <Text style={styles.cardSubtitle}>
            Verify mobile number and set secure password
          </Text>

          <Field
            label="Hospital Name"
            icon="🏥"
            placeholder="City General Hospital"
            value={form.hospitalName}
            onChangeText={(v) => handleChange('hospitalName', v)}
            error={errors.hospitalName}
          />

          <Field
            label="Email Address"
            icon="📧"
            placeholder="admin@hospital.com"
            value={form.email}
            onChangeText={(v) => handleChange('email', v)}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>📱 Mobile Number</Text>

          <View style={[styles.inlineRow, errors.phone && styles.errorBox]}>
            <TextInput
              style={styles.inlineInput}
              placeholder="10 digit mobile number"
              placeholderTextColor="#aaa"
              value={form.phone}
              onChangeText={(v) => handleChange('phone', v)}
              keyboardType="phone-pad"
              maxLength={MAX_PHONE_LENGTH}
            />

            <TouchableOpacity
              style={styles.smallBtn}
              onPress={sendOtp}
              disabled={loading}
            >
              <Text style={styles.smallBtnText}>
                {otpSent ? 'Resend' : 'Send OTP'}
              </Text>
            </TouchableOpacity>
          </View>

          {!!errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

          {otpSent && (
            <>
              <Text style={styles.label}>🔐 OTP Verification</Text>

              <View style={[styles.inlineRow, errors.otp && styles.errorBox]}>
                <TextInput
                  style={styles.inlineInput}
                  placeholder="Enter OTP"
                  placeholderTextColor="#aaa"
                  value={form.otp}
                  onChangeText={(v) => handleChange('otp', v)}
                  keyboardType="numeric"
                  maxLength={6}
                />

                <TouchableOpacity
                  style={[
                    styles.smallBtn,
                    phoneVerified && { backgroundColor: Colors.success || '#16A34A' },
                  ]}
                  onPress={verifyOtp}
                  disabled={phoneVerified || loading}
                >
                  <Text style={styles.smallBtnText}>
                    {phoneVerified ? 'Verified' : 'Verify'}
                  </Text>
                </TouchableOpacity>
              </View>

              {!!errors.otp && <Text style={styles.errorText}>{errors.otp}</Text>}
            </>
          )}

          <Text style={styles.label}>🔒 Password</Text>

          <View style={[styles.passwordRow, errors.password && styles.errorBox]}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Example: Hospital@123"
              placeholderTextColor="#aaa"
              secureTextEntry={!showPassword}
              value={form.password}
              onChangeText={(v) => handleChange('password', v)}
              maxLength={15}
            />

            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeBtn}
            >
              <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          {!!errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}

          <Text style={styles.label}>🔒 Confirm Password</Text>

          <View style={[styles.passwordRow, errors.confirmPassword && styles.errorBox]}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Re-enter password"
              placeholderTextColor="#aaa"
              secureTextEntry={!showConfirm}
              value={form.confirmPassword}
              onChangeText={(v) => handleChange('confirmPassword', v)}
              maxLength={15}
            />

            <TouchableOpacity
              onPress={() => setShowConfirm((prev) => !prev)}
              style={styles.eyeBtn}
            >
              <Text style={styles.eyeIcon}>{showConfirm ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          {!!errors.confirmPassword && (
            <Text style={styles.errorText}>{errors.confirmPassword}</Text>
          )}


          <TouchableOpacity
            style={[styles.registerBtn, loading && { opacity: 0.6 }]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.registerBtnText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>

            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Login</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Text style={styles.footer}>© 2026 HospioOne. All rights reserved.</Text>
      </ScrollView>

      <Modal visible={successVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successBox}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successTitle}>
              Welcome, {successHospitalName || 'Hospital'}!
            </Text>
            <Text style={styles.successText}>
              Your hospital account has been created successfully. Please sign in to continue.
            </Text>

            <TouchableOpacity
              style={styles.successBtn}
              onPress={() => {
                setSuccessVisible(false);
                navigation.navigate('Login');
              }}
            >
              <Text style={styles.successBtnText}>Go to Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function Field({ label, icon, error, multiline, ...rest }) {
  return (
    <>
      <Text style={styles.label}>
        {icon} {label}
      </Text>

      <TextInput
        style={[
          styles.input,
          multiline && { height: 72, textAlignVertical: 'top' },
          error && styles.errorBox,
        ]}
        placeholderTextColor="#aaa"
        multiline={multiline}
        {...rest}
      />

      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.primaryDark },
  content: { paddingBottom: 40 },
  bgCircle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.primary + '15',
    top: -60,
    right: -80,
  },
  bgCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.cyan + '12',
    bottom: 100,
    left: -60,
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 28,
  },
  logoImg: {
    width: 160,
    height: 90,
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
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 10,
  },
  cardTitle: {
    fontSize: 20,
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
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F5FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inlineInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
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
  smallBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 10,
    marginRight: 6,
  },
  smallBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 12,
  },
  passwordHelp: {
    backgroundColor: '#EFF6FF',
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '700',
    padding: 10,
    borderRadius: 10,
    marginTop: 16,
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
  registerBtn: {
    marginTop: 24,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.32,
    shadowRadius: 8,
    elevation: 5,
  },
  registerBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  loginLink: {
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  successBox: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  successIcon: {
    fontSize: 44,
    marginBottom: 10,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  successText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  successBtn: {
    marginTop: 20,
    backgroundColor: Colors.primary,
    paddingVertical: 13,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  successBtnText: {
    color: '#fff',
    fontWeight: '900',
  },
});
