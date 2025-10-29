import { StyleSheet, Platform } from 'react-native';

export const COLORS = {
  primary: '#007AFF', // iOS blue
  secondary: '#5856D6',
  background: '#FFFFFF',
  surface: '#F2F2F7',
  textPrimary: '#1C1C1E',
  textSecondary: '#3A3A3C',
  error: '#FF3B30',
  success: '#34C759',
  warning: '#FF9500',
  disabled: '#C7C7CC',
  border: '#D1D1D6',
  overlay: 'rgba(0,0,0,0.3)',
};

export const FONT_SIZES = {
  small: 12,
  regular: 16,
  medium: 18,
  large: 22,
  xlarge: 28,
};

export const SPACING = {
  tiny: 4,
  small: 8,
  regular: 16,
  medium: 24,
  large: 32,
  xlarge: 40,
};

export const BORDER_RADIUS = {
  small: 4,
  regular: 8,
  large: 12,
};

export const ACCESSIBILITY = {
  minTouchSize: 44, // Minimum touch target size for accessibility
  highContrastText: {
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  focusOutline: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
};

export const SHADOWS = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  android: {
    elevation: 3,
  },
});

export const sharedStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.regular,
  },
  textPrimary: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.regular,
    fontWeight: '400',
  },
  textSecondary: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.small,
    fontWeight: '400',
  },
  heading: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.large,
    fontWeight: '600',
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.small,
    paddingHorizontal: SPACING.medium,
    borderRadius: BORDER_RADIUS.regular,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS,
  },
  buttonText: {
    color: COLORS.background,
    fontSize: FONT_SIZES.regular,
    fontWeight: '600',
  },
  input: {
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.small,
    paddingVertical: SPACING.small,
    paddingHorizontal: SPACING.regular,
    fontSize: FONT_SIZES.regular,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.small,
    marginTop: SPACING.tiny,
  },
  disabled: {
    opacity: 0.5,
  },
  accessibleTouchArea: {
    minWidth: ACCESSIBILITY.minTouchSize,
    minHeight: ACCESSIBILITY.minTouchSize,
    justifyContent: 'center',
    alignItems: 'center',
  },
  focusVisible: {
    ...ACCESSIBILITY.focusOutline,
  },
});