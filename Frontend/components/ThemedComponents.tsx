import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewProps,
} from "react-native";
import { useColors } from "@/hooks/useColors";

// Card
export function Card({
  children,
  style,
  ...props
}: ViewProps & { children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderWidth: 1,
          borderColor: colors.border,
          padding: 16,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

// Button
interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  title,
  variant = "primary",
  size = "md",
  loading,
  icon,
  style,
  disabled,
  ...props
}: ButtonProps) {
  const colors = useColors();
  const bgMap = {
    primary: colors.primary,
    secondary: colors.secondary,
    outline: "transparent",
    ghost: "transparent",
    danger: colors.destructive,
  };
  const textColorMap = {
    primary: colors.primaryForeground,
    secondary: colors.secondaryForeground,
    outline: colors.primary,
    ghost: colors.primary,
    danger: colors.destructiveForeground,
  };
  const sizeMap = { sm: 36, md: 48, lg: 56 };
  const fontMap = { sm: 13, md: 15, lg: 17 };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      disabled={disabled || loading}
      style={[
        {
          backgroundColor: bgMap[variant],
          height: sizeMap[size],
          borderRadius: colors.radius,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          paddingHorizontal: 20,
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderColor: variant === "outline" ? colors.primary : undefined,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={textColorMap[variant]} size="small" />
      ) : (
        <>
          {icon}
          <Text
            style={{
              color: textColorMap[variant],
              fontSize: fontMap[size],
              fontWeight: "600",
              fontFamily: "Inter_600SemiBold",
            }}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

// Input
interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Input({
  label,
  error,
  leftIcon,
  rightIcon,
  style,
  ...props
}: InputProps) {
  const colors = useColors();
  return (
    <View style={{ gap: 6 }}>
      {label && (
        <Text
          style={{
            fontSize: 13,
            fontWeight: "500",
            color: colors.mutedForeground,
            fontFamily: "Inter_500Medium",
          }}
        >
          {label}
        </Text>
      )}
      <View
        style={[
          {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.card,
            borderRadius: colors.radius,
            borderWidth: 1.5,
            borderColor: error ? colors.destructive : colors.border,
            paddingHorizontal: 14,
            height: 50,
          },
        ]}
      >
        {leftIcon && <View style={{ marginRight: 10 }}>{leftIcon}</View>}
        <TextInput
          style={[
            {
              flex: 1,
              fontSize: 15,
              color: colors.foreground,
              fontFamily: "Inter_400Regular",
            },
            style,
          ]}
          placeholderTextColor={colors.mutedForeground}
          {...props}
        />
        {rightIcon && <View style={{ marginLeft: 10 }}>{rightIcon}</View>}
      </View>
      {error && (
        <Text
          style={{
            fontSize: 12,
            color: colors.destructive,
            fontFamily: "Inter_400Regular",
          }}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

// Badge
interface BadgeProps {
  label: string;
  variant?: "default" | "success" | "warning" | "danger" | "info" | "muted";
  size?: "sm" | "md";
}

export function Badge({ label, variant = "default", size = "sm" }: BadgeProps) {
  const colors = useColors();
  const bgMap = {
    default: colors.primary + "18",
    success: colors.success + "18",
    warning: colors.warning + "18",
    danger: colors.destructive + "18",
    info: colors.info + "18",
    muted: colors.muted,
  };
  const textColorMap = {
    default: colors.primary,
    success: colors.success,
    warning: colors.warning,
    danger: colors.destructive,
    info: colors.info,
    muted: colors.mutedForeground,
  };
  return (
    <View
      style={{
        backgroundColor: bgMap[variant],
        borderRadius: 100,
        paddingHorizontal: size === "sm" ? 8 : 12,
        paddingVertical: size === "sm" ? 3 : 5,
        alignSelf: "flex-start",
      }}
    >
      <Text
        style={{
          fontSize: size === "sm" ? 11 : 13,
          fontWeight: "600",
          color: textColorMap[variant],
          fontFamily: "Inter_600SemiBold",
        }}
      >
        {label}
      </Text>
    </View>
  );
}

// Section Header
export function SectionHeader({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
}) {
  const colors = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 18,
            fontWeight: "700",
            color: colors.foreground,
            fontFamily: "Inter_700Bold",
          }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            style={{
              fontSize: 13,
              color: colors.mutedForeground,
              marginTop: 2,
              fontFamily: "Inter_400Regular",
            }}
          >
            {subtitle}
          </Text>
        )}
      </View>
      {action && onAction && (
        <TouchableOpacity onPress={onAction}>
          <Text
            style={{
              fontSize: 13,
              color: colors.primary,
              fontWeight: "600",
              fontFamily: "Inter_600SemiBold",
            }}
          >
            {action}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// Empty State
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const colors = useColors();
  return (
    <View
      style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 12 }}
    >
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: colors.muted,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </View>
      <Text
        style={{
          fontSize: 17,
          fontWeight: "600",
          color: colors.foreground,
          fontFamily: "Inter_600SemiBold",
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      {description && (
        <Text
          style={{
            fontSize: 14,
            color: colors.mutedForeground,
            fontFamily: "Inter_400Regular",
            textAlign: "center",
            lineHeight: 21,
          }}
        >
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} size="sm" style={{ marginTop: 8 }} />
      )}
    </View>
  );
}

// Loading Skeleton
export function Skeleton({
  width,
  height,
  borderRadius = 8,
  style,
}: {
  width?: number | string;
  height: number;
  borderRadius?: number;
  style?: object;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        {
          width: width as number,
          height,
          borderRadius,
          backgroundColor: colors.muted,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({});
