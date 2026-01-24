import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, typography, shadows } from '../theme/theme';

const ActivityCheckbox = ({ label, checked, onPress, color = colors.primary }) => {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        checked && { backgroundColor: color + '10', borderColor: color } // 10 is hex transparency ~6%
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <Text style={[
          styles.label,
          checked && { color: color, fontWeight: '600' }
        ]}>
          {label}
        </Text>

        <View style={[
          styles.checkbox,
          { borderColor: checked ? color : colors.textSecondary },
          checked && { backgroundColor: color }
        ]}>
          {checked && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginBottom: spacing.s,
    borderWidth: 1,
    borderColor: 'transparent',
    ...shadows.small,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.m,
    minHeight: 60,
  },
  label: {
    ...typography.body,
    fontSize: 16,
    color: colors.text,
    flex: 1,
    marginRight: spacing.m,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ActivityCheckbox;
