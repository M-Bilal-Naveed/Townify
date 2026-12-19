import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getErrorMessage } from "@/api/axios";
import { useColors } from "@/hooks/useColors";
import { useAuth, UserRole } from "@/context/AuthContext";
import { Button, Input } from "@/components/ThemedComponents";

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { email: prefillEmail } = useLocalSearchParams<{ email?: string }>();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(prefillEmail ?? "");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  async function handleRegister() {
    console.log("first")
    if (!name.trim() || !email.trim() || !password.trim() || !phone.trim() || !/^(03\d{2}-\d{7}|03\d{9})$/.test(phone.trim())) {
      setError("Please fill in all required fields including a valid phone number.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password, role });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.replace("/(tabs)");
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: bottomInset + 24,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: colors.navy,
            paddingTop: topInset + 20,
            paddingHorizontal: 20,
            paddingBottom: 28,
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "rgba(255,255,255,0.15)",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
            }}
          >
            <Feather name="arrow-left" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 26,
              fontWeight: "700",
              color: "#FFFFFF",
              fontFamily: "Inter_700Bold",
            }}
          >
            Create Account
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: "rgba(255,255,255,0.6)",
              fontFamily: "Inter_400Regular",
              marginTop: 6,
            }}
          >
            Join your community today
          </Text>
        </View>

        <View style={{ paddingHorizontal: 24, paddingTop: 28, gap: 18 }}>
          {error ? (
            <View
              style={{
                backgroundColor: colors.destructive + "18",
                borderRadius: colors.radius,
                padding: 12,
                flexDirection: "row",
                gap: 8,
              }}
            >
              <Feather name="alert-circle" size={16} color={colors.destructive} />
              <Text
                style={{ flex: 1, fontSize: 13, color: colors.destructive, fontFamily: "Inter_400Regular" }}
              >
                {error}
              </Text>
            </View>
          ) : null}

          {/* Role Selection */}
          <View style={{ gap: 8 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: "500",
                color: colors.mutedForeground,
                fontFamily: "Inter_500Medium",
              }}
            >
              Account Type
            </Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {(["user", "worker"] as UserRole[]).map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setRole(r)}
                  style={{
                    flex: 1,
                    height: 50,
                    borderRadius: colors.radius,
                    borderWidth: 2,
                    borderColor: role === r ? colors.primary : colors.border,
                    backgroundColor: role === r ? colors.primary + "12" : colors.card,
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                    gap: 8,
                  }}
                >
                  <Feather
                    name={r === "user" ? "user" : "tool"}
                    size={16}
                    color={role === r ? colors.primary : colors.mutedForeground}
                  />
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "600",
                      fontFamily: "Inter_600SemiBold",
                      color: role === r ? colors.primary : colors.mutedForeground,
                      textTransform: "capitalize",
                    }}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Input
            label="Full Name *"
            value={name}
            onChangeText={setName}
            placeholder="Ahmad Ali"
            leftIcon={<Feather name="user" size={16} color={colors.mutedForeground} />}
          />

          <Input
            label="Email Address *"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon={<Feather name="mail" size={16} color={colors.mutedForeground} />}
          />

          <Input
            label="Phone Number *"
            value={phone}
            onChangeText={setPhone}
            placeholder="03XX-XXXXXXX"
            keyboardType="phone-pad"
            leftIcon={<Feather name="phone" size={16} color={colors.mutedForeground} />}
          />

          <Input
            label="Password *"
            value={password}
            onChangeText={setPassword}
            placeholder="Minimum 6 characters"
            secureTextEntry
            leftIcon={<Feather name="lock" size={16} color={colors.mutedForeground} />}
          />

          <Button title="Create Account" onPress={handleRegister} loading={loading} size="lg" />

          <View style={{ flexDirection: "row", justifyContent: "center", gap: 6 }}>
            <Text style={{ fontSize: 14, color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
              Already have an account?
            </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.primary,
                  fontWeight: "600",
                  fontFamily: "Inter_600SemiBold",
                }}
              >
                Sign In
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
