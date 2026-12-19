import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/hooks/useColors';
import { useData, Complaint } from '@/context/DataContext';
import { Badge, Card, EmptyState } from '@/components/ThemedComponents';

const STATUS_FILTERS = [
  'all',
  'pending',
  'in_progress',
  'resolved',
  'rejected',
];
const STATUS_LABELS: Record<string, string> = {
  all: 'All',
  pending: 'Pending',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

function ComplaintCard({
  complaint,
  onPress,
}: {
  complaint: Complaint;
  onPress: () => void;
}) {
  const colors = useColors();
  const statusVariant = {
    pending: 'warning' as const,
    in_progress: 'info' as const,
    resolved: 'success' as const,
    rejected: 'danger' as const,
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={{ marginBottom: 12 }}>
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
              {complaint.title}
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: colors.mutedForeground,
                fontFamily: 'Inter_400Regular',
                lineHeight: 19,
              }}
              numberOfLines={2}
            >
              {complaint.description}
            </Text>
          </View>
          <Badge
            label={STATUS_LABELS[complaint.status]}
            variant={statusVariant[complaint.status]}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 12,
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Feather name='tag' size={12} color={colors.mutedForeground} />
            <Text
              style={{
                fontSize: 12,
                color: colors.mutedForeground,
                fontFamily: 'Inter_400Regular',
              }}
            >
              {complaint.category}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Feather name='clock' size={12} color={colors.mutedForeground} />
            <Text
              style={{
                fontSize: 12,
                color: colors.mutedForeground,
                fontFamily: 'Inter_400Regular',
              }}
            >
              {timeAgo(complaint.createdAt)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Feather name='chevron-right' size={14} color={colors.primary} />
            <Text
              style={{
                fontSize: 12,
                color: colors.primary,
                fontFamily: 'Inter_500Medium',
              }}
            >
              Details
            </Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

export default function ComplaintsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { complaints, complaintsState, fetchComplaints } = useData();
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    fetchComplaints(
      selectedStatus === 'all' ? undefined : { status: selectedStatus },
    );
  }, [fetchComplaints, selectedStatus]);

  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  const filtered = complaints.filter(
    (c) => selectedStatus === 'all' || c.status === selectedStatus,
  );

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === 'pending').length,
    in_progress: complaints.filter((c) => c.status === 'in_progress').length,
    resolved: complaints.filter((c) => c.status === 'resolved').length,
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* ── Header ─────────────────────────────────────────────────── */}
      <View
        style={{
          backgroundColor: colors.navy,
          paddingTop: topInset + 12,
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
      >
        <Text style={styles.headerTitle}>Complaints</Text>
        <Text style={styles.headerSubtitle}>Track your community issues</Text>

        {/* Stats Row */}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
          {[
            { label: 'Total', value: stats.total, color: '#fff' },
            { label: 'Pending', value: stats.pending, color: '#FB8C00' },
            { label: 'Active', value: stats.in_progress, color: '#039BE5' },
            { label: 'Resolved', value: stats.resolved, color: '#43A047' },
          ].map((s) => (
            <View
              key={s.label}
              style={{
                flex: 1,
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderRadius: 10,
                padding: 10,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: '700',
                  color: s.color,
                  fontFamily: 'Inter_700Bold',
                }}
              >
                {s.value}
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  color: 'rgba(255,255,255,0.6)',
                  fontFamily: 'Inter_400Regular',
                }}
              >
                {s.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Filter chips — always visible, never clipped ────────────── */}
      <View style={{ backgroundColor: colors.background }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingVertical: 14,
            gap: 8,
          }}
        >
          {STATUS_FILTERS.map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => {
                setSelectedStatus(s);
                Haptics.selectionAsync().catch(() => {});
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    selectedStatus === s ? colors.primary : colors.secondary,
                  borderColor:
                    selectedStatus === s ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '500',
                  fontFamily: 'Inter_500Medium',
                  color:
                    selectedStatus === s
                      ? colors.primaryForeground
                      : colors.foreground,
                }}
              >
                {STATUS_LABELS[s]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ── Loading / error ─────────────────────────────────────────── */}
      {complaintsState.loading && complaints.length === 0 ? (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <ActivityIndicator size='large' color={colors.primary} />
        </View>
      ) : null}

      {complaintsState.error ? (
        <View
          style={{
            margin: 20,
            padding: 12,
            backgroundColor: colors.destructive + '15',
            borderRadius: 12,
          }}
        >
          <Text style={{ color: colors.destructive }}>
            {complaintsState.error}
          </Text>
        </View>
      ) : null}

      {/* ── List — bottom padding clears the FAB ────────────────────── */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 4,
          paddingBottom: 120, 
          flexGrow: 1,
        }}
        renderItem={({ item }) => (
          <ComplaintCard
            complaint={item}
            onPress={() =>
              router.push({
                pathname: '/complaint-detail',
                params: { id: item.id },
              })
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={
              <Feather
                name='alert-circle'
                size={32}
                color={colors.mutedForeground}
              />
            }
            title='No complaints found'
            description="You haven't filed any complaints yet. Tap the button below to report an issue."
          />
        }
      />

      {/* ── FAB — pill with icon + label, bottom-right ──────────────── */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/new-complaint')}
        activeOpacity={0.85}
      >
        <Feather name='plus' size={20} color='#fff' />
        <Text style={styles.fabLabel}>New Complaint</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'Inter_400Regular',
    marginTop: 4,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 30,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  fabLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
