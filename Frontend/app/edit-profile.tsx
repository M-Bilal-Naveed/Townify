import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/api/axios';
import { updateUser } from '@/api/users';
import { updateWorkerProfile } from '@/api/workers';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { Button, Input } from '@/components/ThemedComponents';
import { pickImage, uploadToCloudinary } from '@/utils/imageUpload';
import {
  mapUser,
  mapServiceTypeToApi,
  mapServiceTypeToUi,
} from '@/utils/mappers';

// Same category set used in service-request.tsx, so the values a worker
// selects here line up with the categories residents pick when posting a
// request.
const CATEGORIES = [
  { id: 'electrical', label: 'Electrical', icon: 'zap' as const },
  { id: 'plumbing', label: 'Plumbing', icon: 'droplet' as const },
  { id: 'carpentry', label: 'Carpentry', icon: 'tool' as const },
  { id: 'ac_repair', label: 'AC Repair', icon: 'wind' as const },
  { id: 'painting', label: 'Painting', icon: 'edit-2' as const },
  { id: 'pest_control', label: 'Pest Control', icon: 'shield' as const },
];

export default function EditProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updateUser: setUser } = useAuth();

  const isWorker = user?.role === 'worker';

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');

  
  const [area, setArea] = useState(user?.address?.area ?? '');
  const [city, setCity] = useState(user?.address?.city ?? '');


  const [experience, setExperience] = useState(
    user?.workerProfile?.experience != null
      ? String(user.workerProfile.experience)
      : '',
  );
  const [hourlyRate, setHourlyRate] = useState(
    user?.workerProfile?.hourlyRate != null
      ? String(user.workerProfile.hourlyRate)
      : '',
  );

  const [skills, setSkills] = useState<string[]>(() =>
    (user?.workerProfile?.skills ?? []).map(mapServiceTypeToUi),
  );

  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [error, setError] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar ?? '');

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  function toggleSkill(id: string) {
    setSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  }

  async function handleChangePhoto() {
    try {
      setPhotoUploaded(false);
      const uris = await pickImage({ allowsEditing: true, aspect: [1, 1] });
      if (!uris[0]) return;
      setUploadingPhoto(true);
      const url = await uploadToCloudinary(uris[0]);
      setAvatarUrl(url);
      setPhotoUploaded(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSave() {
    if (!name.trim() || !user) return;
    setLoading(true);
    setError('');
    try {
      const addressPayload =
        area.trim() || city.trim()
          ? {
              area: area.trim() || undefined,
              city: city.trim() || undefined,
              street: user.address?.street,
            }
          : user.address;

      let latestApiUser = await updateUser(user.id, {
        name: name.trim(),
        phone: phone.trim() || undefined,
        profileImage: avatarUrl || undefined,
        address: addressPayload,
      });

      if (isWorker) {
        latestApiUser = await updateWorkerProfile({
          bio: bio.trim() || undefined,
          experience: experience.trim() ? parseInt(experience, 10) : undefined,
          hourlyRate: hourlyRate.trim() ? parseInt(hourlyRate, 10) : undefined,
          skills: skills.length ? skills.map(mapServiceTypeToApi) : undefined,
        });
      }

      setUser(mapUser(latestApiUser));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
      router.back();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile.'));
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
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Edit Profile</Text>
        </View>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <Text
            style={{
              fontSize: 15,
              color: colors.accent,
              fontFamily: 'Inter_600SemiBold',
            }}
          >
            {loading ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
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
        {/* Avatar */}
        <View style={{ alignItems: 'center', paddingVertical: 16 }}>
          <TouchableOpacity onPress={handleChangePhoto} activeOpacity={0.8}>
            <View
              style={[
                styles.avatarContainer,
                { backgroundColor: colors.accent },
              ]}
            >
              {avatarUrl ? (
                <Image
                  source={{ uri: avatarUrl }}
                  style={styles.avatarImage}
                  contentFit='cover'
                />
              ) : (
                <Text
                  style={{
                    fontSize: 40,
                    fontWeight: '700',
                    color: '#FFFFFF',
                    fontFamily: 'Inter_700Bold',
                  }}
                >
                  {(name || user?.name || 'U').charAt(0).toUpperCase()}
                </Text>
              )}
              <View
                style={[
                  styles.cameraOverlay,
                  { backgroundColor: 'rgba(0,0,0,0.45)' },
                ]}
              >
                {uploadingPhoto ? (
                  <ActivityIndicator color='#FFFFFF' size='small' />
                ) : (
                  <Feather name='camera' size={22} color='#FFFFFF' />
                )}
              </View>
            </View>
          </TouchableOpacity>

          {uploadingPhoto && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                marginTop: 10,
              }}
            >
              <ActivityIndicator size='small' color={colors.primary} />
              <Text
                style={{
                  fontSize: 13,
                  color: colors.mutedForeground,
                  fontFamily: 'Inter_400Regular',
                }}
              >
                Uploading photo...
              </Text>
            </View>
          )}
          {photoUploaded && !uploadingPhoto && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                marginTop: 10,
              }}
            >
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: colors.success ?? '#22c55e',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Feather name='check' size={13} color='#FFFFFF' />
              </View>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.success ?? '#22c55e',
                  fontFamily: 'Inter_500Medium',
                }}
              >
                Photo uploaded successfully
              </Text>
            </View>
          )}
          <Text
            style={{
              fontSize: 12,
              color: colors.mutedForeground,
              fontFamily: 'Inter_400Regular',
              marginTop: 6,
            }}
          >
            Tap photo to change
          </Text>
        </View>

        {error ? (
          <View
            style={{
              backgroundColor: colors.destructive + '18',
              borderRadius: 12,
              padding: 12,
              flexDirection: 'row',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <Feather name='alert-circle' size={16} color={colors.destructive} />
            <Text
              style={{
                flex: 1,
                color: colors.destructive,
                fontFamily: 'Inter_400Regular',
                fontSize: 13,
              }}
            >
              {error}
            </Text>
          </View>
        ) : null}

        <Input
          label='Full Name *'
          value={name}
          onChangeText={setName}
          placeholder='Your full name'
          leftIcon={
            <Feather name='user' size={16} color={colors.mutedForeground} />
          }
        />

        {/* Email — read only */}
        <View style={{ gap: 6 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: '500',
              color: colors.mutedForeground,
              fontFamily: 'Inter_500Medium',
            }}
          >
            Email (cannot be changed)
          </Text>
          <View
            style={{
              backgroundColor: colors.muted,
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <Feather name='mail' size={16} color={colors.mutedForeground} />
            <Text
              style={{
                fontSize: 15,
                color: colors.mutedForeground,
                fontFamily: 'Inter_400Regular',
              }}
            >
              {user?.email}
            </Text>
          </View>
        </View>

        <Input
          label='Phone Number'
          value={phone}
          onChangeText={setPhone}
          placeholder='+92 300 0000000'
          keyboardType='phone-pad'
          leftIcon={
            <Feather name='phone' size={16} color={colors.mutedForeground} />
          }
        />

        <Input
          label='Area / Neighbourhood'
          value={area}
          onChangeText={setArea}
          placeholder='e.g. DHA Phase 5'
          leftIcon={
            <Feather name='map-pin' size={16} color={colors.mutedForeground} />
          }
        />

        <Input
          label='City'
          value={city}
          onChangeText={setCity}
          placeholder='e.g. Lahore'
          leftIcon={
            <Feather name='map-pin' size={16} color={colors.mutedForeground} />
          }
        />

        <Input
          label='Bio'
          value={bio}
          onChangeText={setBio}
          placeholder='Tell us about yourself...'
          leftIcon={
            <Feather name='info' size={16} color={colors.mutedForeground} />
          }
        />

        {/* Worker-only fields */}
        {isWorker && (
          <>
            <Input
              label='Years of Experience'
              value={experience}
              onChangeText={(t) => setExperience(t.replace(/[^0-9]/g, ''))}
              placeholder='e.g. 5'
              keyboardType='numeric'
              leftIcon={
                <Feather
                  name='briefcase'
                  size={16}
                  color={colors.mutedForeground}
                />
              }
            />

            <Input
              label='Hourly Rate (Rs.)'
              value={hourlyRate}
              onChangeText={(t) => setHourlyRate(t.replace(/[^0-9]/g, ''))}
              placeholder='e.g. 500'
              keyboardType='numeric'
              leftIcon={
                <Feather
                  name='dollar-sign'
                  size={16}
                  color={colors.mutedForeground}
                />
              }
            />

            <View style={{ gap: 10 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '500',
                  color: colors.mutedForeground,
                  fontFamily: 'Inter_500Medium',
                }}
              >
                Services You Offer
              </Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => {
                  const selected = skills.includes(cat.id);
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => toggleSkill(cat.id)}
                      style={[
                        styles.catCard,
                        {
                          backgroundColor: selected
                            ? colors.primary + '15'
                            : colors.card,
                          borderColor: selected
                            ? colors.primary
                            : colors.border,
                        },
                      ]}
                    >
                      <Feather
                        name={cat.icon}
                        size={20}
                        color={
                          selected ? colors.primary : colors.mutedForeground
                        }
                      />
                      <Text
                        style={{
                          fontSize: 11,
                          fontFamily: 'Inter_500Medium',
                          color: selected ? colors.primary : colors.foreground,
                          marginTop: 6,
                          textAlign: 'center',
                        }}
                      >
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </>
        )}

        <Button
          title='Save Changes'
          onPress={handleSave}
          loading={loading}
          disabled={!name.trim() || uploadingPhoto}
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
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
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
