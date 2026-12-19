import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { useData, Worker, ServiceRequest } from '@/context/DataContext';
import {
  Badge,
  Card,
  EmptyState,
  Input,
  SectionHeader,
} from '@/components/ThemedComponents';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'plumbing', label: 'Plumbing' },
  { id: 'carpentry', label: 'Carpentry' },
  { id: 'ac_repair', label: 'AC Repair' },
  { id: 'painting', label: 'Painting' },
  { id: 'pest_control', label: 'Pest Control' },
];

const CAT_ICONS: Record<string, any> = {
  electrical: 'zap',
  plumbing: 'droplet',
  carpentry: 'tool',
  ac_repair: 'wind',
  painting: 'edit-2',
  pest_control: 'shield',
};

function WorkerCard({
  worker,
  onPress,
}: {
  worker: Worker;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: colors.primary + '18',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {worker.avatar ? (
              <Image
                source={{ uri: worker.avatar }}
                style={{ width: 56, height: 56, borderRadius: 28 }}
                contentFit='cover'
              />
            ) : (
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: '700',
                  color: colors.primary,
                  fontFamily: 'Inter_700Bold',
                }}
              >
                {worker.name.charAt(0)}
              </Text>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: colors.foreground,
                  fontFamily: 'Inter_600SemiBold',
                }}
              >
                {worker.name}
              </Text>
              <Badge
                label={worker.available ? 'Available' : 'Busy'}
                variant={worker.available ? 'success' : 'muted'}
              />
            </View>
            <Text
              style={{
                fontSize: 13,
                color: colors.primary,
                fontFamily: 'Inter_500Medium',
                marginTop: 2,
              }}
            >
              {worker.profession}
            </Text>
            <View style={{ flexDirection: 'row', gap: 14, marginTop: 8 }}>
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <Feather name='star' size={13} color='#F59E0B' />
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.foreground,
                    fontFamily: 'Inter_500Medium',
                  }}
                >
                  {worker.rating}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.mutedForeground,
                    fontFamily: 'Inter_400Regular',
                  }}
                >
                  ({worker.reviews})
                </Text>
              </View>
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <Feather
                  name='map-pin'
                  size={12}
                  color={colors.mutedForeground}
                />
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.mutedForeground,
                    fontFamily: 'Inter_400Regular',
                  }}
                >
                  {worker.location}
                </Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '700',
                  color: colors.foreground,
                  fontFamily: 'Inter_700Bold',
                }}
              >
                Rs. {worker.hourlyRate.toLocaleString()}/hr
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.mutedForeground,
                  fontFamily: 'Inter_400Regular',
                }}
              >
                {worker.completedJobs} jobs done
              </Text>
            </View>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

function JobCard({
  request,
  onPress,
  onQuote,
  isWorker,
  alreadyQuoted,
  currentUserId,
}: {
  request: ServiceRequest;
  onPress: () => void;
  onQuote?: () => void;
  isWorker?: boolean;
  alreadyQuoted?: boolean;
  currentUserId?: string;
}) {
  const colors = useColors();
  const icon = CAT_ICONS[request.category] ?? 'tool';

 
  const myQuotation =
    isWorker && currentUserId
      ? request.quotations.find((q) => q.workerId === currentUserId)
      : null;

  const myQuotationStatus = myQuotation?.status ?? null;

  
  function getStatusBadge() {
    if (isWorker && myQuotationStatus) {
      if (myQuotationStatus === 'accepted') {
        return <Badge label='Accepted' variant='success' />;
      }
      if (myQuotationStatus === 'rejected') {
      
        return (
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 100,
              backgroundColor: colors.destructive + '18',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Feather name='x-circle' size={11} color={colors.destructive} />
            <Text
              style={{
                fontSize: 11,
                fontFamily: 'Inter_600SemiBold',
                color: colors.destructive,
              }}
            >
              Rejected
            </Text>
          </View>
        );
      }
      if (myQuotationStatus === 'pending') {
        return <Badge label='Sent' variant='info' />;
      }
    }
    // Default: service request status for residents
    return (
      <Badge
        label={request.status.replace('_', ' ')}
        variant={
          request.status === 'completed'
            ? 'success'
            : request.status === 'quoted'
              ? 'info'
              : request.status === 'accepted'
                ? 'success'
                : 'warning'
        }
      />
    );
  }

  return (
    <Card style={{ marginBottom: 12 }}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 10 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: colors.primary + '15',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Feather name={icon} size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '700',
                  color: colors.foreground,
                  fontFamily: 'Inter_700Bold',
                  textTransform: 'capitalize',
                }}
              >
                {request.category.replace('_', ' ')}
              </Text>
              {getStatusBadge()}
            </View>
            <Text
              style={{
                fontSize: 13,
                color: colors.mutedForeground,
                fontFamily: 'Inter_400Regular',
                marginTop: 3,
                lineHeight: 19,
              }}
              numberOfLines={2}
            >
              {request.description}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 14, flexWrap: 'wrap' }}>
          {request.userName ? (
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
            >
              {request.userAvatar ? (
                <Image
                  source={{ uri: request.userAvatar }}
                  style={{ width: 16, height: 16, borderRadius: 8 }}
                  contentFit='cover'
                />
              ) : (
                <Feather name='user' size={12} color={colors.mutedForeground} />
              )}
              <Text
                style={{
                  fontSize: 12,
                  color: colors.mutedForeground,
                  fontFamily: 'Inter_400Regular',
                }}
              >
                {request.userName}
              </Text>
            </View>
          ) : null}
          {request.userLocation ? (
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
            >
              <Feather
                name='map-pin'
                size={12}
                color={colors.mutedForeground}
              />
              <Text
                style={{
                  fontSize: 12,
                  color: colors.mutedForeground,
                  fontFamily: 'Inter_400Regular',
                }}
              >
                {request.userLocation}
              </Text>
            </View>
          ) : null}
          {request.budget ? (
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
            >
              <Feather
                name='dollar-sign'
                size={12}
                color={colors.mutedForeground}
              />
              <Text
                style={{
                  fontSize: 12,
                  color: colors.mutedForeground,
                  fontFamily: 'Inter_400Regular',
                }}
              >
                Rs. {request.budget.toLocaleString()}
              </Text>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Feather
              name='message-square'
              size={12}
              color={colors.mutedForeground}
            />
            <Text
              style={{
                fontSize: 12,
                color: colors.mutedForeground,
                fontFamily: 'Inter_400Regular',
              }}
            >
              {request.quotations.length} quotation
              {request.quotations.length !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Worker action row */}
      {isWorker && (
        <View
          style={{
            flexDirection: 'row',
            gap: 10,
            marginTop: 12,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          {/* If rejected — show re-quote option */}
          {myQuotationStatus === 'rejected' ? (
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                paddingVertical: 6,
                paddingHorizontal: 10,
                backgroundColor: colors.destructive + '10',
                borderRadius: 10,
                borderWidth: 1,
                borderColor: colors.destructive + '30',
              }}
            >
              <Feather name='x-circle' size={14} color={colors.destructive} />
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: 'Inter_500Medium',
                  color: colors.destructive,
                  flex: 1,
                }}
              >
                Your quotation was rejected
              </Text>
            </View>
          ) : !myQuotationStatus ? (
            // Not quoted yet — show Send Quotation button
            <TouchableOpacity
              onPress={onQuote}
              style={{
                flex: 1,
                height: 38,
                borderRadius: 10,
                backgroundColor: colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 6,
              }}
            >
              <Feather name='send' size={14} color='#FFF' />
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: '#FFF',
                  fontFamily: 'Inter_600SemiBold',
                }}
              >
                Send Quotation
              </Text>
            </TouchableOpacity>
          ) : (
            // Pending or accepted — show "Quotation Sent" pill
            <View
              style={{
                flex: 1,
                height: 38,
                borderRadius: 10,
                backgroundColor: colors.muted,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 6,
              }}
            >
              <Feather name='check' size={14} color={colors.mutedForeground} />
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: colors.mutedForeground,
                  fontFamily: 'Inter_600SemiBold',
                }}
              >
                Quotation Sent
              </Text>
            </View>
          )}

          {/* View My Quote button — shown when pending or accepted, not when rejected */}
          {myQuotationStatus && myQuotationStatus !== 'rejected' && (
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: '/quotations',
                  params: { requestId: request.id },
                })
              }
              style={{
                height: 38,
                borderRadius: 10,
                borderWidth: 1.5,
                borderColor: colors.primary + '50',
                paddingHorizontal: 14,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 6,
              }}
            >
              <Feather name='eye' size={13} color={colors.primary} />
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: colors.primary,
                  fontFamily: 'Inter_600SemiBold',
                }}
              >
                My Quote
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </Card>
  );
}
export default function ServicesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const {
    workers,
    serviceRequests,
    workersState,
    serviceRequestsState,
    fetchWorkers,
    fetchServiceRequests,
  } = useData();
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchWorkers();
    fetchServiceRequests();
  }, [fetchWorkers, fetchServiceRequests]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [workerTab, setWorkerTab] = useState<
    'jobboard' | 'myrequests' | 'workers'
  >('jobboard');

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const isWorker = user?.role === 'worker';
  const myId = user?.id ?? 'u1';

  const filteredWorkers = workers.filter((w) => {
    const matchCat =
      selectedCategory === 'all' || w.category === selectedCategory;
    const matchSearch =
      !search ||
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.profession.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const jobBoard = serviceRequests.filter(
    (r) =>
      r.userId !== myId && (r.status === 'pending' || r.status === 'quoted'),
  );

  const myRequests = serviceRequests.filter((r) => r.userId === myId);
  const activeMyRequests = myRequests.filter((r) => r.status !== 'completed');

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.navy,
          paddingTop: topInset + 12,
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
      >
        <Text style={styles.headerTitle}>
          {isWorker ? 'Job Hub' : 'Labour Finder'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {isWorker
            ? 'Browse jobs & send quotations'
            : 'Find skilled professionals near you'}
        </Text>
        <View style={{ marginTop: 14 }}>
          <Input
            value={search}
            onChangeText={setSearch}
            placeholder={
              isWorker
                ? 'Search jobs or workers...'
                : 'Search plumber, electrician...'
            }
            leftIcon={
              <Feather name='search' size={16} color={colors.mutedForeground} />
            }
          />
        </View>

        {/* Worker mode tabs */}
        {isWorker && (
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 14 }}>
            {[
              {
                key: 'jobboard' as const,
                label: 'Job Board',
                icon: 'briefcase' as const,
                count: jobBoard.length,
              },
              {
                key: 'myrequests' as const,
                label: 'My Jobs',
                icon: 'list' as const,
                count: activeMyRequests.length,
              },
              {
                key: 'workers' as const,
                label: 'Workers',
                icon: 'users' as const,
              },
            ].map((tab) => (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setWorkerTab(tab.key)}
                style={[
                  styles.workerTab,
                  {
                    backgroundColor:
                      workerTab === tab.key
                        ? colors.accent
                        : 'rgba(255,255,255,0.12)',
                    flex: 1,
                  },
                ]}
              >
                <Feather
                  name={tab.icon}
                  size={12}
                  color={
                    workerTab === tab.key ? '#FFF' : 'rgba(255,255,255,0.7)'
                  }
                />
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: 'Inter_600SemiBold',
                    color:
                      workerTab === tab.key ? '#FFF' : 'rgba(255,255,255,0.7)',
                  }}
                >
                  {tab.label}
                  {'count' in tab && (tab as any).count > 0
                    ? ` (${(tab as any).count})`
                    : ''}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {(workersState.loading || serviceRequestsState.loading) &&
      workers.length === 0 &&
      serviceRequests.length === 0 ? (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <ActivityIndicator size='large' color={colors.primary} />
        </View>
      ) : null}

      {(workersState.error || serviceRequestsState.error) && (
        <View
          style={{
            margin: 20,
            padding: 12,
            backgroundColor: colors.destructive + '15',
            borderRadius: 12,
          }}
        >
          <Text style={{ color: colors.destructive }}>
            {workersState.error || serviceRequestsState.error}
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Platform.OS === 'web' ? 120 : 90,
        }}
      >
        {/* ── WORKER: JOB BOARD ── */}
        {isWorker && workerTab === 'jobboard' && (
          <View style={{ padding: 20 }}>
            <SectionHeader
              title={`Open Jobs (${jobBoard.length})`}
              subtitle="Tap 'Send Quotation' to bid on a job"
            />
            {jobBoard.length === 0 ? (
              <EmptyState
                icon={
                  <Feather
                    name='briefcase'
                    size={32}
                    color={colors.mutedForeground}
                  />
                }
                title='No jobs available'
                description='New job requests from users will appear here automatically.'
              />
            ) : (
              jobBoard
                .filter(
                  (r) =>
                    !search ||
                    r.category.includes(search.toLowerCase()) ||
                    r.description.toLowerCase().includes(search.toLowerCase()),
                )
                .map((req) => {
                  const alreadyQuoted = req.quotations.some(
                    (q) => q.workerId === myId,
                  );
                  return (
                    <JobCard
                      key={req.id}
                      request={req}
                      isWorker
                      alreadyQuoted={alreadyQuoted}
                      currentUserId={myId}
                      onPress={() =>
                        router.push({
                          pathname: '/quotations',
                          params: { requestId: req.id },
                        })
                      }
                      onQuote={() =>
                        router.push({
                          pathname: '/send-quotation',
                          params: {
                            requestId: req.id,
                            category: req.category,
                            description: req.description,
                            userName: req.userName ?? '',
                            userLocation: req.userLocation ?? '',
                            userAvatar: req.userAvatar,
                            budget: req.budget ? req.budget.toString() : '',
                          },
                        })
                      }
                  
                    />
                  );
                })
            )}
          </View>
        )}

        {/* ── WORKER: MY REQUESTS ── */}
        {isWorker && workerTab === 'myrequests' && (
          <View style={{ padding: 20 }}>
            <SectionHeader
              title='My Posted Jobs'
              subtitle='Jobs you posted as a resident'
            />
            {activeMyRequests.length === 0 ? (
              <EmptyState
                icon={
                  <Feather
                    name='file-plus'
                    size={32}
                    color={colors.mutedForeground}
                  />
                }
                title='No requests yet'
                description='As a worker you can also post job requests like any resident.'
                actionLabel='Post a Request'
                onAction={() =>
                  router.push({
                    pathname: '/service-request',
                    params: { category: 'electrical' },
                  })
                }
              />
            ) : (
              activeMyRequests.map((req) => (
                <JobCard
                  key={req.id}
                  request={req}
                  onPress={() =>
                    router.push({
                      pathname: '/quotations',
                      params: { requestId: req.id },
                    })
                  }
                />
              ))
            )}
          </View>
        )}

        {/* ── WORKER: WORKER FINDER ── */}
        {isWorker && workerTab === 'workers' && (
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingVertical: 16,
                gap: 8,
              }}
            >
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => {
                    setSelectedCategory(cat.id);
                    Haptics.selectionAsync().catch(() => {});
                  }}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor:
                        selectedCategory === cat.id
                          ? colors.primary
                          : colors.secondary,
                      borderColor:
                        selectedCategory === cat.id
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '500',
                      fontFamily: 'Inter_500Medium',
                      color:
                        selectedCategory === cat.id
                          ? colors.primaryForeground
                          : colors.foreground,
                    }}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={{ paddingHorizontal: 20 }}>
              <SectionHeader title={`Workers (${filteredWorkers.length})`} />
              {filteredWorkers.map((w) => (
                <WorkerCard
                  key={w.id}
                  worker={w}
                  onPress={() =>
                    router.push({
                      pathname: '/worker-profile',
                      params: { workerId: w.id },
                    })
                  }
                />
              ))}
            </View>
          </View>
        )}

        {/* ── USER: DEFAULT VIEW ── */}
        {!isWorker && (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingVertical: 16,
                gap: 8,
              }}
            >
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => {
                    setSelectedCategory(cat.id);
                    Haptics.selectionAsync().catch(() => {});
                  }}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor:
                        selectedCategory === cat.id
                          ? colors.primary
                          : colors.secondary,
                      borderColor:
                        selectedCategory === cat.id
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '500',
                      fontFamily: 'Inter_500Medium',
                      color:
                        selectedCategory === cat.id
                          ? colors.primaryForeground
                          : colors.foreground,
                    }}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {activeMyRequests.length > 0 && (
              <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
                <SectionHeader
                  title='My Active Requests'
                  action='View All'
                  onAction={() => {}}
                />
                {activeMyRequests.slice(0, 2).map((req) => (
                  <JobCard
                    key={req.id}
                    request={req}
                    onPress={() =>
                      router.push({
                        pathname: '/quotations',
                        params: { requestId: req.id },
                      })
                    }
                  />
                ))}
              </View>
            )}

            <View style={{ paddingHorizontal: 20 }}>
              <SectionHeader
                title={`Available Workers (${filteredWorkers.length})`}
                subtitle={
                  selectedCategory !== 'all'
                    ? CATEGORIES.find((c) => c.id === selectedCategory)?.label
                    : undefined
                }
              />
              {filteredWorkers.length === 0 ? (
                <EmptyState
                  icon={
                    <Feather
                      name='tool'
                      size={32}
                      color={colors.mutedForeground}
                    />
                  }
                  title='No workers found'
                  description='Try changing your search or category filter.'
                />
              ) : (
                filteredWorkers.map((w) => (
                  <WorkerCard
                    key={w.id}
                    worker={w}
                    onPress={() =>
                      router.push({
                        pathname: '/worker-profile',
                        params: { workerId: w.id },
                      })
                    }
                  />
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={[
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: Platform.OS === 'web' ? 104 : 74,
          },
        ]}
        onPress={() =>
          router.push({
            pathname: '/service-request',
            params: {
              category:
                selectedCategory !== 'all' ? selectedCategory : 'electrical',
            },
          })
        }
        activeOpacity={0.85}
      >
        <Feather name='plus' size={22} color='#fff' />
        <Text
          style={{
            color: '#fff',
            fontWeight: '600',
            fontFamily: 'Inter_600SemiBold',
            fontSize: 14,
          }}
        >
          {isWorker ? 'Post Job' : 'New Request'}
        </Text>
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
  workerTab: {
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  fab: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    height: 52,
    borderRadius: 26,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
});
