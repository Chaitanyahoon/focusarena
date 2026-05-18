import React, { useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useAppStore } from '../stores/appStore'
import { mobileTheme } from '../theme'

export default function LoginScreen({ navigation }: any) {
  const { login, authLoading, error, setError } = useAppStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Enter email and password.')
      return
    }
    await login({ email, password })
  }

  return (
    <LinearGradient colors={[mobileTheme.background, mobileTheme.backgroundElevated, mobileTheme.background]} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.wrapper}>
        <View style={styles.card}>
          <Text style={styles.logoText}>FOCUS<Text style={{ color: mobileTheme.accent }}>ARENA</Text></Text>
          <Text style={styles.subtitle}>Hunter System</Text>

          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="Email"
            placeholderTextColor={mobileTheme.textDim}
            style={styles.input}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Password"
            placeholderTextColor={mobileTheme.textDim}
            style={styles.input}
          />

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable onPress={handleLogin} disabled={authLoading} style={styles.loginButton}>
            {authLoading ? (
              <ActivityIndicator color="#050914" />
            ) : (
              <Text style={styles.loginButtonLabel}>ENTER ARENA</Text>
            )}
          </Pressable>

          <Pressable onPress={() => navigation.navigate('Register')} style={styles.switchButton}>
            <Text style={styles.switchText}>Don't have an account? Register</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  wrapper: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  card: { borderRadius: 24, borderWidth: 1, borderColor: mobileTheme.border, backgroundColor: 'rgba(10,15,30,0.95)', padding: 22, gap: 14 },
  logoText: { fontSize: 24, fontWeight: '900', color: mobileTheme.text, letterSpacing: 2 },
  subtitle: { color: mobileTheme.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase' },
  input: { borderRadius: 14, borderWidth: 1, borderColor: mobileTheme.borderSoft, backgroundColor: mobileTheme.panelSoft, paddingHorizontal: 14, paddingVertical: 13, color: mobileTheme.text, fontSize: 15, minHeight: 48 },
  errorBanner: { borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,0,60,0.2)', backgroundColor: 'rgba(255,0,60,0.1)', paddingHorizontal: 12, paddingVertical: 10 },
  errorText: { color: mobileTheme.danger, fontSize: 12, fontWeight: '700' },
  loginButton: { marginTop: 4, borderRadius: 14, backgroundColor: mobileTheme.accent, alignItems: 'center', justifyContent: 'center', minHeight: 50 },
  loginButtonLabel: { color: '#050914', fontSize: 12, fontWeight: '900', letterSpacing: 1.8 },
  switchButton: { marginTop: 6, alignItems: 'center', padding: 8 },
  switchText: { color: mobileTheme.textMuted, fontSize: 13, fontWeight: '600' },
})
