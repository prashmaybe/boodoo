import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from './theme.js';

const RARITY_COLORS = {
  common: '#9A9388',
  rare: '#3B82F6',
  epic: '#673A91',
  legendary: '#C29A52',
  mythic: '#9E2029',
};

/**
 * HealthBar — Displays character or boss health with smooth percentage fill.
 */
export const HealthBar = ({
  current = 100,
  max = 100,
  label,
  color = '#9E2029',
  style,
}) => {
  const theme = useTheme();
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.max(0, (current / safeMax) * 100));

  return (
    <View style={[styles.barContainer, style]}>
      {label ? (
        <View style={styles.barHeader}>
          <Text style={[styles.barLabel, { color: theme.colors?.text || '#E9DFC9' }]}>
            {label}
          </Text>
          <Text style={[styles.barValue, { color: theme.colors?.muted || '#9A9388' }]}>
            {current} / {max}
          </Text>
        </View>
      ) : null}
      <View style={styles.healthTrack}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
};

/**
 * XPProgressBar — Displays player or character level and experience progress.
 */
export const XPProgressBar = ({
  level = 1,
  xp = 0,
  xpToNextLevel = 100,
  color = '#C29A52',
  style,
}) => {
  const safeMax = xpToNextLevel > 0 ? xpToNextLevel : 1;
  const pct = Math.min(100, Math.max(0, (xp / safeMax) * 100));

  return (
    <View style={[styles.barContainer, style]}>
      <View style={styles.barHeader}>
        <Text style={styles.xpLevel}>LVL {level}</Text>
        <Text style={styles.barValue}>
          {xp} / {xpToNextLevel} XP
        </Text>
      </View>
      <View style={styles.xpTrack}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
};

/**
 * CurrencyBadge — Compact pill for displaying game currencies.
 */
export const CurrencyBadge = ({ label, amount = 0, accentColor = '#C29A52', style }) => {
  return (
    <View style={[styles.currencyPill, { borderColor: accentColor }, style]}>
      <View style={[styles.currencyDot, { backgroundColor: accentColor }]} />
      <Text style={styles.currencyAmount}>{amount}</Text>
      {label ? <Text style={styles.currencyLabel}>{label}</Text> : null}
    </View>
  );
};

/**
 * RarityBadge — Displays item or character rarity tier.
 */
export const RarityBadge = ({ rarity = 'common', style }) => {
  const color = RARITY_COLORS[rarity] || RARITY_COLORS.common;
  return (
    <View style={[styles.rarityBadge, { borderColor: color }, style]}>
      <Text style={[styles.rarityText, { color }]}>{String(rarity).toUpperCase()}</Text>
    </View>
  );
};

/**
 * EquipmentSlotCard — Interactive slot card for weapons, armour, and auras.
 */
export const EquipmentSlotCard = ({
  slotLabel,
  itemName,
  rarity = 'common',
  equipped = false,
  onPress,
  style,
}) => {
  const color = RARITY_COLORS[rarity] || RARITY_COLORS.common;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.slotCard,
        { borderColor: equipped ? color : '#2E2A25' },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text style={styles.slotLabel}>{String(slotLabel).toUpperCase()}</Text>
      <Text style={styles.slotItemName} numberOfLines={1}>
        {itemName || 'Empty Slot'}
      </Text>
      {itemName ? <RarityBadge rarity={rarity} style={styles.slotRarity} /> : null}
    </Pressable>
  );
};

/**
 * RewardTile — Daily login or mission reward tile.
 */
export const RewardTile = ({
  title,
  subtitle,
  claimed = false,
  locked = false,
  onPress,
  style,
}) => {
  return (
    <Pressable
      onPress={onPress}
      disabled={claimed || locked}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.rewardTile,
        claimed && styles.rewardClaimed,
        locked && styles.rewardLocked,
        pressed && !claimed && !locked && styles.pressed,
        style,
      ]}
    >
      <Text style={styles.rewardTitle}>{title}</Text>
      {subtitle ? <Text style={styles.rewardSubtitle}>{subtitle}</Text> : null}
      <Text style={[styles.rewardStatus, claimed && styles.rewardStatusClaimed]}>
        {claimed ? 'CLAIMED' : locked ? 'LOCKED' : 'CLAIM'}
      </Text>
    </Pressable>
  );
};

/**
 * GameStatBar — Character attribute bar (Attack, Defense, Speed, Spirit).
 */
export const GameStatBar = ({
  label,
  value = 0,
  maxValue = 200,
  color = '#C29A52',
  style,
}) => {
  const safeMax = maxValue > 0 ? maxValue : 1;
  const pct = Math.min(100, Math.max(0, (value / safeMax) * 100));

  return (
    <View style={[styles.barContainer, style]}>
      <View style={styles.barHeader}>
        <Text style={styles.statLabel}>{String(label).toUpperCase()}</Text>
        <Text style={styles.statValue}>{value}</Text>
      </View>
      <View style={styles.xpTrack}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  barContainer: {
    marginBottom: 8,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  barValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9A9388',
  },
  healthTrack: {
    height: 10,
    backgroundColor: '#202020',
    borderRadius: 9999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2E2A25',
  },
  xpTrack: {
    height: 6,
    backgroundColor: '#202020',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 9999,
  },
  xpLevel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#C29A52',
    letterSpacing: 1,
  },
  currencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#202020',
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  currencyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  currencyAmount: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E9DFC9',
  },
  currencyLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9A9388',
  },
  rarityBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  rarityText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  slotCard: {
    backgroundColor: '#151515',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  slotLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9A9388',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  slotItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E9DFC9',
  },
  slotRarity: {
    marginTop: 6,
  },
  rewardTile: {
    backgroundColor: '#151515',
    borderWidth: 1,
    borderColor: '#C29A52',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardClaimed: {
    borderColor: '#2E2A25',
    opacity: 0.65,
  },
  rewardLocked: {
    borderColor: '#2E2A25',
    opacity: 0.45,
  },
  rewardTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E9DFC9',
    marginBottom: 2,
  },
  rewardSubtitle: {
    fontSize: 11,
    color: '#9A9388',
    marginBottom: 6,
  },
  rewardStatus: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C29A52',
    letterSpacing: 0.8,
  },
  rewardStatusClaimed: {
    color: '#2E7D4F',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9A9388',
    letterSpacing: 0.6,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E9DFC9',
  },
  pressed: {
    opacity: 0.8,
  },
});
