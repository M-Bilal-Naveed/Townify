import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/hooks/useColors';
import { getErrorMessage } from '@/api/axios';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import { LocationPicker } from '@/components/LocationPicker';
import { Button, Input } from '@/components/ThemedComponents';
import { mapServiceTypeToApi } from '@/utils/mappers';
import {
  pickedLocationFromUserAddress,
  toApiLocation,
  type PickedLocation,
} from '@/utils/location';

const CATEGORIES = [
  { id: 'electrical', label: 'Electrical', icon: 'zap' as const },
  { id: 'plumbing', label: 'Plumbing', icon: 'droplet' as const },
  { id: 'carpentry', label: 'Carpentry', icon: 'tool' as const },
  { id: 'ac_repair', label: 'AC Repair', icon: 'wind' as const },
  { id: 'painting', label: 'Painting', icon: 'edit-2' as const },
  { id: 'pest_control', label: 'Pest Control', icon: 'shield' as const },
];

export default function ServiceRequestScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { category: initialCategory } = useLocalSearchParams<{
    category: string;
  }>();
  const { user } = useAuth();
  const { createServiceRequest } = useData();

  const [category, setCategory] = useState(initialCategory ?? 'electrical');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [budgetError, setBudgetError] = useState('');
  const [location, setLocation] = useState<PickedLocation | null>(() =>
    pickedLocationFromUserAddress(user?.address ?? null),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  function validateBudget(value: string): string {
    if (!value.trim())
      return 'Please enter your estimated budget so workers can send better quotations.';
    const num = parseInt(value, 10);
    if (isNaN(num) || num <= 0)
      return 'Please enter a valid budget amount greater than 0.';
    if (num < 100) return 'Budget seems too low. Minimum budget is Rs. 100.';
    if (num > 10000000) return 'Please enter a realistic budget amount.';
    return '';
  }

  function handleBudgetChange(value: string) {
    // Only allow digits
    const cleaned = value.replace(/[^0-9]/g, '');
    setBudget(cleaned);
    if (budgetError) setBudgetError('');
  }

  async function handleSubmit() {
    if (!description.trim()) return;

    // Validate budget before submitting
    const bErr = validateBudget(budget);
    if (bErr) {
      setBudgetError(bErr);
      return;
    }

    setLoading(true);
    setError('');
    try {
      await createServiceRequest({
        title: `${category.replace('_', ' ')} service request`,
        description: description.trim(),
        serviceType: mapServiceTypeToApi(category),
        budget: { max: parseInt(budget, 10), min: 0, currency: 'PKR' },
        location: location ? toApiLocation(location) : undefined,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
      router.push('/(tabs)/services');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to post service request.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.navy,
          paddingTop: topInset + 12,
          paddingHorizontal: 20,
          paddingBottom: 20,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name='arrow-left' size={20} color='#FFFFFF' />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Service Request</Text>
          <Text style={styles.headerSubtitle}>
            Workers will send you quotations
          </Text>
        </View>
      </View>

      <ScrollView
        keyboardShouldPersistTaps='handled'
        contentContainerStyle={{
          padding: 20,
          paddingBottom: bottomInset + 24,
          gap: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <View
            style={{
              backgroundColor: colors.destructive + '18',
              borderRadius: colors.radius,
              padding: 12,
            }}
          >
            <Text
              style={{
                color: colors.destructive,
                fontFamily: 'Inter_400Regular',
              }}
            >
              {error}
            </Text>
          </View>
        ) : null}

        {/* Category */}
        <View style={{ gap: 10 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: '500',
              color: colors.mutedForeground,
              fontFamily: 'Inter_500Medium',
            }}
          >
            Service Category
          </Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setCategory(cat.id)}
                style={[
                  styles.catCard,
                  {
                    backgroundColor:
                      category === cat.id ? colors.primary + '15' : colors.card,
                    borderColor:
                      category === cat.id ? colors.primary : colors.border,
                  },
                ]}
              >
                <Feather
                  name={cat.icon}
                  size={20}
                  color={
                    category === cat.id
                      ? colors.primary
                      : colors.mutedForeground
                  }
                />
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: 'Inter_500Medium',
                    color:
                      category === cat.id ? colors.primary : colors.foreground,
                    marginTop: 6,
                    textAlign: 'center',
                  }}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={{ gap: 6 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: '500',
              color: colors.mutedForeground,
              fontFamily: 'Inter_500Medium',
            }}
          >
            Describe the Issue *
          </Text>
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: colors.radius,
              borderWidth: 1.5,
              borderColor: colors.border,
              padding: 14,
            }}
          >
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder='Describe what needs to be done...'
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={5}
              textAlignVertical='top'
              style={{
                fontSize: 15,
                color: colors.foreground,
                fontFamily: 'Inter_400Regular',
                minHeight: 100,
              }}
            />
          </View>
        </View>

        <LocationPicker
          label='Service Location'
          value={location}
          onChange={setLocation}
          placeholder='Where should the worker come?'
        />

        {/* Budget — now required */}
        <View style={{ gap: 6 }}>
          <Input
            label='Your Budget (Rs.) *'
            value={budget}
            onChangeText={handleBudgetChange}
            placeholder='e.g. 2500'
            keyboardType='numeric'
            error={budgetError}
            leftIcon={
              <Feather
                name='dollar-sign'
                size={16}
                color={
                  budgetError ? colors.destructive : colors.mutedForeground
                }
              />
            }
          />

          {/* Budget tip — shown when no error and budget is empty */}
          {!budgetError && !budget ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: 8,
                backgroundColor: colors.info + '12',
                borderRadius: 10,
                padding: 10,
              }}
            >
              <Feather
                name='info'
                size={13}
                color={colors.info}
                style={{ marginTop: 1 }}
              />
              <Text
                style={{
                  flex: 1,
                  fontSize: 12,
                  color: colors.info,
                  fontFamily: 'Inter_400Regular',
                  lineHeight: 18,
                }}
              >
                Setting a budget helps workers send you more accurate quotations
                and increases the chance of getting a good offer.
              </Text>
            </View>
          ) : null}

          {/* Budget preview — shown when user types a valid amount */}
          {budget && !budgetError && parseInt(budget) > 0 ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: colors.success + '12',
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            >
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <Feather name='check-circle' size={13} color={colors.success} />
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.success,
                    fontFamily: 'Inter_500Medium',
                  }}
                >
                  Budget set
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color: colors.success,
                  fontFamily: 'Inter_700Bold',
                }}
              >
                Rs. {parseInt(budget).toLocaleString()}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Info Box */}
        <View
          style={{
            backgroundColor: colors.info + '12',
            borderRadius: colors.radius,
            padding: 14,
            flexDirection: 'row',
            gap: 10,
          }}
        >
          <Feather
            name='info'
            size={16}
            color={colors.info}
            style={{ marginTop: 1 }}
          />
          <Text
            style={{
              flex: 1,
              fontSize: 13,
              color: colors.info,
              fontFamily: 'Inter_400Regular',
              lineHeight: 20,
            }}
          >
            Once submitted, available workers will send quotations. Compare
            their prices and ratings before accepting.
          </Text>
        </View>

        <Button
          title='Post Request'
          onPress={handleSubmit}
          loading={loading}
          disabled={!description.trim()}
          size='lg'
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catCard: {
    width: '30%',
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 14,
    alignItems: 'center',
    flexGrow: 1,
    minWidth: 90,
    maxWidth: 120,
  },
});
