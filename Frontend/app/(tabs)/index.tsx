import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/api/axios';
import { createSOS } from '@/api/sos';
import { getCurrentPickedLocation, toApiLocation } from '@/utils/location';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import { Badge, Card, SectionHeader } from '@/components/ThemedComponents';

const SERVICE_CATEGORIES = [
  {
    id: 'electrical',
    label: 'Electrical',
    icon: 'zap' as const,
    color: '#F59E0B',
  },
  {
    id: 'plumbing',
    label: 'Plumbing',
    icon: 'droplet' as const,
    color: '#3B82F6',
  },
  {
    id: 'carpentry',
    label: 'Carpentry',
    icon: 'tool' as const,
    color: '#8B5CF6',
  },
  {
    id: 'ac_repair',
    label: 'AC Repair',
    icon: 'wind' as const,
    color: '#06B6D4',
  },
  {
    id: 'painting',
    label: 'Painting',
    icon: 'edit-2' as const,
    color: '#10B981',
  },
  {
    id: 'pest_control',
    label: 'Pest Control',
    icon: 'shield' as const,
    color: '#EF4444',
  },
  {
    id: 'restaurants',
    label: 'Food Order',
    icon: 'coffee' as const,
    color: '#F97316',
  },
  {
    id: 'complaints',
    label: 'Complaints',
    icon: 'alert-circle' as const,
    color: '#6366F1',
  },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const {
    complaints,
    serviceRequests,
    unreadNotificationsCount,
    complaintsState,
    serviceRequestsState,
    fetchComplaints,
    fetchServiceRequests,
    fetchNotifications,
  } = useData();
  const [sosModalVisible, setSosModalVisible] = useState(false);
  const [sosLoading, setSosLoading] = useState(false);

  useEffect(() => {
    fetchComplaints();
    fetchServiceRequests();
    fetchNotifications();
  }, [fetchComplaints, fetchServiceRequests, fetchNotifications]);

  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  const pendingComplaints = complaints.filter(
    (c) => c.status !== 'resolved',
  ).length;
  const activeRequests = serviceRequests.filter(
    (r) => r.status !== 'completed',
  ).length;

  function handleSOSPress() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
      () => {},
    );
    setSosModalVisible(true);
  }

  async function confirmSOS() {
    setSosLoading(true);
    try {
      const picked = await getCurrentPickedLocation();

      await createSOS({
        emergencyType: 'other',
        description: 'Emergency SOS activated from Townify app',
        location: toApiLocation(picked),
      });

      setSosModalVisible(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {},
      );
      Alert.alert(
        'SOS Activated',
        'Emergency services have been notified. Help is on the way.',
        [{ text: 'OK' }],
      );
      await fetchNotifications();
    } catch (err) {
      Alert.alert(
        'SOS Failed',
        getErrorMessage(err, 'Could not send SOS alert.'),
      );
    } finally {
      setSosLoading(false);
    }
  }

  function handleServicePress(id: string) {
    Haptics.selectionAsync().catch(() => {});
    if (id === 'restaurants') {
      router.push("/restaurants");
    } else if (id === 'complaints') {
      router.push('/(tabs)/complaints');
    } else {
      router.push({
        pathname: '/service-request',
        params: { category: id },
      });
    }
  }

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.navy,
            paddingTop: topInset + 12,
          },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 13,
              color: 'rgba(255,255,255,0.6)',
              fontFamily: 'Inter_400Regular',
            }}
          >
            {greeting()},
          </Text>
          <Text
            style={{
              fontSize: 22,
              fontWeight: '700',
              color: '#FFFFFF',
              fontFamily: 'Inter_700Bold',
            }}
          >
            {user?.name?.split(' ')[0] ?? 'Welcome'}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              marginTop: 4,
            }}
          >
            <Feather name='map-pin' size={11} color='rgba(255,255,255,0.6)' />
            <Text
              style={{
                fontSize: 12,
                color: 'rgba(255,255,255,0.6)',
                fontFamily: 'Inter_400Regular',
              }}
            >
              {user?.location ?? 'Lahore, Pakistan'}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            style={styles.iconBtn}
          >
            <Feather name='bell' size={20} color='#FFFFFF' />
            {unreadNotificationsCount > 0 && (
              <View
                style={[styles.badge, { backgroundColor: colors.destructive }]}
              >
                <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>
                  {unreadNotificationsCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {(complaintsState.loading || serviceRequestsState.loading) &&
      complaints.length === 0 ? (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <ActivityIndicator size='large' color={colors.primary} />
        </View>
      ) : null}

      {(complaintsState.error || serviceRequestsState.error) && (
        <View
          style={{
            margin: 20,
            padding: 12,
            backgroundColor: colors.destructive + '15',
            borderRadius: 12,
          }}
        >
          <Text
            style={{
              color: colors.destructive,
              fontFamily: 'Inter_400Regular',
            }}
          >
            {complaintsState.error || serviceRequestsState.error}
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Platform.OS === 'ios' ? 80 : 20,
        }}
      >
        {/* Stats */}
        <View
          style={[
            styles.statsRow,
            { backgroundColor: colors.navy, paddingBottom: 24 },
          ]}
        >
          <View
            style={[
              styles.statCard,
              { backgroundColor: 'rgba(255,255,255,0.12)' },
            ]}
          >
            <Text style={styles.statNumber}>{pendingComplaints}</Text>
            <Text style={styles.statLabel}>Active Complaints</Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: 'rgba(255,255,255,0.12)' },
            ]}
          >
            <Text style={styles.statNumber}>{activeRequests}</Text>
            <Text style={styles.statLabel}>Service Requests</Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: 'rgba(255,255,255,0.12)' },
            ]}
          >
            <Text style={styles.statNumber}>{unreadNotificationsCount}</Text>
            <Text style={styles.statLabel}>Notifications</Text>
          </View>
        </View>

        {/* SOS Button */}
        <TouchableOpacity
          onPress={handleSOSPress}
          style={[styles.sosButton, { backgroundColor: colors.destructive }]}
          activeOpacity={0.85}
        >
          <View style={styles.sosInner}>
            <Feather name='alert-octagon' size={26} color='#FFFFFF' />
            <View>
              <Text style={styles.sosTitle}>Emergency SOS</Text>
              <Text style={styles.sosSubtitle}>
                Tap to alert emergency services
              </Text>
            </View>
          </View>
          <Feather
            name='chevron-right'
            size={20}
            color='rgba(255,255,255,0.7)'
          />
        </TouchableOpacity>

        <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
          {/* Service Categories */}
          <SectionHeader
            title='Quick Services'
            subtitle='What do you need today?'
          />
          <View style={styles.servicesGrid}>
            {SERVICE_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => handleServicePress(cat.id)}
                style={[
                  styles.serviceCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.serviceIcon,
                    { backgroundColor: cat.color + '18' },
                  ]}
                >
                  <Feather name={cat.icon} size={22} color={cat.color} />
                </View>
                <Text
                  style={[styles.serviceLabel, { color: colors.foreground }]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Recent Activity */}
          <View style={{ marginTop: 28 }}>
            <SectionHeader
              title='Recent Activity'
              action='See All'
              onAction={() => router.push('/(tabs)/complaints')}
            />
            {complaints.slice(0, 2).map((comp) => (
              <TouchableOpacity
                key={comp.id}
                onPress={() =>
                  router.push({
                    pathname: '/complaint-detail',
                    params: { id: comp.id },
                  })
                }
              >
                <Card style={{ marginBottom: 10 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <View style={{ flex: 1, marginRight: 12 }}>
                      <Text
                        style={{
                          fontSize: 15,
                          fontWeight: '600',
                          color: colors.foreground,
                          fontFamily: 'Inter_600SemiBold',
                          marginBottom: 4,
                        }}
                      >
                        {comp.title}
                      </Text>
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.mutedForeground,
                          fontFamily: 'Inter_400Regular',
                        }}
                        numberOfLines={2}
                      >
                        {comp.description}
                      </Text>
                    </View>
                    <Badge
                      label={comp.status.replace('_', ' ')}
                      variant={
                        comp.status === 'resolved'
                          ? 'success'
                          : comp.status === 'in_progress'
                            ? 'info'
                            : comp.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                      }
                    />
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
            {complaints.length === 0 && (
              <View
                style={{
                  alignItems: 'center',
                  padding: 24,
                  backgroundColor: colors.muted,
                  borderRadius: colors.radius,
                }}
              >
                <Text
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: 'Inter_400Regular',
                    fontSize: 14,
                  }}
                >
                  No recent activity
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* SOS Confirmation Modal */}
      <Modal
        visible={sosModalVisible}
        transparent
        animationType='fade'
        onRequestClose={() => setSosModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.card, borderRadius: colors.radius * 2 },
            ]}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: colors.destructive + '18',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Feather
                name='alert-octagon'
                size={36}
                color={colors.destructive}
              />
            </View>
            <Text
              style={{
                fontSize: 20,
                fontWeight: '700',
                color: colors.foreground,
                fontFamily: 'Inter_700Bold',
                marginBottom: 8,
                textAlign: 'center',
              }}
            >
              Activate SOS?
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.mutedForeground,
                fontFamily: 'Inter_400Regular',
                textAlign: 'center',
                lineHeight: 21,
                marginBottom: 24,
              }}
            >
              This will immediately alert emergency services and share your
              current location.
            </Text>
            <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
              <Pressable
                onPress={() => setSosModalVisible(false)}
                style={[
                  styles.modalBtn,
                  { backgroundColor: colors.secondary, flex: 1 },
                ]}
              >
                <Text
                  style={{
                    color: colors.secondaryForeground,
                    fontWeight: '600',
                    fontFamily: 'Inter_600SemiBold',
                  }}
                >
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={confirmSOS}
                disabled={sosLoading}
                style={[
                  styles.modalBtn,
                  {
                    backgroundColor: colors.destructive,
                    flex: 1,
                    opacity: sosLoading ? 0.7 : 1,
                  },
                ]}
              >
                {sosLoading ? (
                  <ActivityIndicator color='#fff' />
                ) : (
                  <Text
                    style={{
                      color: '#fff',
                      fontWeight: '700',
                      fontFamily: 'Inter_700Bold',
                    }}
                  >
                    CONFIRM SOS
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  statLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
    textAlign: 'center',
  },
  sosButton: {
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sosInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  sosTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  sosSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  serviceCard: {
    width: '22%',
    aspectRatio: 0.9,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexGrow: 1,
    minWidth: 72,
    maxWidth: 90,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceLabel: {
    fontSize: 11,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    padding: 28,
    alignItems: 'center',
  },
  modalBtn: {
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
