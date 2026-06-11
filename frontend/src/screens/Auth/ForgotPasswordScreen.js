import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  Modal,
} from 'react-native';
import { Colors } from '../../theme';
import { authApi } from '../../api/authApi';

const LOGO = require('../../assets/hospioonelogo.png');

export default function ForgotPasswordScreen({ navigation }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    identifier: '',
    otp: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);

  const handleChange = (field, value) => {
    let finalValue = value;

    if (field === 'otp') {
      finalValue = value.replace(/[^0-9]/g, '').slice(0, 6);
    }

    setForm((prev) => ({
      ...prev,
      [field]: finalValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: '',
      forgotIdentifier: '',
    }));
  };

  const passwordValid = (value) => {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,15}$/.test(value);
  };

  const getErrorMessage = (error, fallback) => {
    const message = error?.message || fallback;
    return message.replace(/^Request failed \(\d+\)\s*/i, '');
  };

  const sendOtp = async () => {
    const nextErrors = {};

    if (!form.identifier.trim()) {
      nextErrors.identifier = 'Email or mobile number is required';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    try {
      setLoading(true);

      const response = await authApi.sendForgotOtp(form.identifier.trim());

      setStep(2);

      Alert.alert(
        'OTP Sent',
        response?.devOtp
          ? `OTP sent successfully.\nTesting OTP: ${response.devOtp}`
          : 'OTP sent successfully'
      );
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'Failed to send OTP'));
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    const nextErrors = {};

    if (!form.otp.trim()) {
      nextErrors.otp = 'OTP is required';
    }

    if (!form.newPassword) {
      nextErrors.newPassword = 'New password is required';
    } else if (!passwordValid(form.newPassword)) {
      nextErrors.newPassword =
        '8-15 chars with A-Z, a-z, number and special character';
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm password is required';
    } else if (form.newPassword !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    try {
      setLoading(true);

      await authApi.resetPassword({
        identifier: form.identifier.trim(),
        otp: form.otp.trim(),
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      setSuccessVisible(true);
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'Password update failed'));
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

        <View style={styles.header}>
          <Image source={LOGO} style={styles.logoImg} />

          <View style={styles.taglineRow}>
            <View style={styles.tagLeft} />
            <Text style={styles.tagline}>Secure Password Recovery</Text>
            <View style={styles.tagRight} />
          </View>
        </View>

        <View style={styles.card}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>

          <Text style={styles.cardTitle}>Forgot Password</Text>

          <Text style={styles.cardSubtitle}>
            {step === 1
              ? 'Enter registered email or mobile number to receive OTP'
              : 'Enter OTP and set your new password'}
          </Text>

          <Text style={styles.label}>📧 Email / 📞 Mobile Number</Text>

          <TextInput
            style={[styles.input, errors.identifier && styles.errorBox]}
            placeholder="Enter email or mobile"
            placeholderTextColor="#aaa"
            value={form.identifier}
            onChangeText={(value) => handleChange('identifier', value)}
            autoCapitalize="none"
            editable={step === 1}
          />

          {!!errors.identifier && (
            <Text style={styles.errorText}>{errors.identifier}</Text>
          )}

          {step === 1 ? (
            <TouchableOpacity
              style={[styles.mainBtn, loading && { opacity: 0.6 }]}
              onPress={sendOtp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.mainBtnText}>Send OTP</Text>
              )}
            </TouchableOpacity>
          ) : (
            <>
              <Text style={styles.label}>🔐 OTP</Text>

              <TextInput
                style={[styles.input, errors.otp && styles.errorBox]}
                placeholder="Enter OTP"
                placeholderTextColor="#aaa"
                value={form.otp}
                onChangeText={(value) => handleChange('otp', value)}
                keyboardType="numeric"
                maxLength={6}
              />

              {!!errors.otp && <Text style={styles.errorText}>{errors.otp}</Text>}

              <Text style={styles.passwordHelp}>
                Password must be 8-15 characters with one capital letter,
                one small letter, one number and one special character.
              </Text>

              <Text style={styles.label}>🔒 New Password</Text>

              <View style={[styles.passwordRow, errors.newPassword && styles.errorBox]}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Example: Hospital@123"
                  placeholderTextColor="#aaa"
                  secureTextEntry={!showNewPassword}
                  value={form.newPassword}
                  onChangeText={(value) => handleChange('newPassword', value)}
                  maxLength={15}
                />

                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowNewPassword((prev) => !prev)}
                >
                  <Text style={styles.eyeIcon}>
                    {showNewPassword ? '🙈' : '👁️'}
                  </Text>
                </TouchableOpacity>
              </View>

              {!!errors.newPassword && (
                <Text style={styles.errorText}>{errors.newPassword}</Text>
              )}

              <Text style={styles.label}>🔒 Confirm Password</Text>

              <View style={[styles.passwordRow, errors.confirmPassword && styles.errorBox]}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Re-enter password"
                  placeholderTextColor="#aaa"
                  secureTextEntry={!showConfirmPassword}
                  value={form.confirmPassword}
                  onChangeText={(value) => handleChange('confirmPassword', value)}
                  maxLength={15}
                />

                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowConfirmPassword((prev) => !prev)}
                >
                  <Text style={styles.eyeIcon}>
                    {showConfirmPassword ? '🙈' : '👁️'}
                  </Text>
                </TouchableOpacity>
              </View>

              {!!errors.confirmPassword && (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              )}

              <TouchableOpacity
                style={[styles.mainBtn, loading && { opacity: 0.6 }]}
                onPress={resetPassword}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.mainBtnText}>Update Password</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resendBtn}
                onPress={sendOtp}
                disabled={loading}
              >
                <Text style={styles.resendText}>Resend OTP</Text>
              </TouchableOpacity>
            </>
          )}

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Remember password? </Text>

            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.footer}>© 2026 HospioOne. All rights reserved.</Text>
      </ScrollView>

      <Modal visible={successVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successBox}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successTitle}>Password Updated</Text>
            <Text style={styles.successText}>
              Your password has been changed successfully. Please sign in with the new password.
            </Text>

            <TouchableOpacity
              style={styles.successBtn}
              onPress={() => {
                setSuccessVisible(false);
                navigation.navigate('Login');
              }}
            >
              <Text style={styles.successBtnText}>Go to Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  backText: {
    color: Colors.primary,
    fontWeight: '800',
    fontSize: 14,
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
    lineHeight: 20,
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
  mainBtn: {
    marginTop: 24,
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
  mainBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  resendBtn: {
    marginTop: 14,
    alignItems: 'center',
  },
  resendText: {
    color: Colors.primary,
    fontWeight: '800',
    fontSize: 13,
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
