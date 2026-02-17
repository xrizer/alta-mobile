import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { clockIn, clockOut, getAttendances } from '../api/attendance';
import type { AttendanceResponse } from '../types';

export default function HomeScreen() {
  const { user, employee, logout } = useAuth();
  const [todayAttendance, setTodayAttendance] = useState<AttendanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTodayAttendance = useCallback(async () => {
    if (!employee) {
      setLoading(false);
      return;
    }
    try {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const res = await getAttendances({
        employee_id: employee.id,
        start_date: dateStr,
        end_date: dateStr,
        limit: 1,
      });
      if (res.data.data && res.data.data.length > 0) {
        setTodayAttendance(res.data.data[0]);
      } else {
        setTodayAttendance(null);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [employee]);

  useEffect(() => {
    fetchTodayAttendance();
  }, [fetchTodayAttendance]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTodayAttendance();
    setRefreshing(false);
  }, [fetchTodayAttendance]);

  async function handleClockIn() {
    if (!employee) {
      Alert.alert('Error', 'No employee profile found');
      return;
    }
    setActionLoading(true);
    try {
      const res = await clockIn({ employee_id: employee.id });
      setTodayAttendance(res.data);
      Alert.alert('Success', 'Clock in recorded!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to clock in');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleClockOut() {
    if (!todayAttendance) return;
    setActionLoading(true);
    try {
      const res = await clockOut(todayAttendance.id);
      setTodayAttendance(res.data);
      Alert.alert('Success', 'Clock out recorded!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to clock out');
    } finally {
      setActionLoading(false);
    }
  }

  function formatTime(dateStr: string | null | undefined): string {
    if (!dateStr) return '--:--';
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    } catch {
      return '--:--';
    }
  }

  function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  const hasClockedIn = !!todayAttendance?.clock_in;
  const hasClockedOut = !!todayAttendance?.clock_out;
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#94a3b8" />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutButton}>
            <Ionicons name="log-out-outline" size={24} color="#ef4444" />
          </TouchableOpacity>
        </View>
        {employee && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {employee.position?.name || 'Employee'} - {employee.department?.name || ''}
            </Text>
          </View>
        )}
      </View>

      {/* Date Card */}
      <View style={styles.dateCard}>
        <Ionicons name="calendar-outline" size={20} color="#94a3b8" />
        <Text style={styles.dateText}>{today}</Text>
      </View>

      {/* Attendance Card */}
      <View style={styles.attendanceCard}>
        <Text style={styles.cardTitle}>Today's Attendance</Text>

        {loading ? (
          <ActivityIndicator color="#3b82f6" style={{ marginVertical: 24 }} />
        ) : (
          <>
            <View style={styles.timeRow}>
              <View style={styles.timeBlock}>
                <Ionicons name="log-in-outline" size={28} color="#22c55e" />
                <Text style={styles.timeLabel}>Clock In</Text>
                <Text style={styles.timeValue}>
                  {formatTime(todayAttendance?.clock_in)}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.timeBlock}>
                <Ionicons name="log-out-outline" size={28} color="#f97316" />
                <Text style={styles.timeLabel}>Clock Out</Text>
                <Text style={styles.timeValue}>
                  {formatTime(todayAttendance?.clock_out)}
                </Text>
              </View>
            </View>

            {todayAttendance?.status && (
              <View style={[styles.statusBadge, getStatusStyle(todayAttendance.status)]}>
                <Text style={styles.statusText}>
                  {todayAttendance.status.toUpperCase()}
                </Text>
              </View>
            )}

            {/* Action Button */}
            {!employee ? (
              <View style={styles.noEmployeeCard}>
                <Ionicons name="information-circle-outline" size={20} color="#f59e0b" />
                <Text style={styles.noEmployeeText}>
                  No employee profile linked to your account
                </Text>
              </View>
            ) : !hasClockedIn ? (
              <TouchableOpacity
                style={[styles.clockButton, styles.clockInButton]}
                onPress={handleClockIn}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="finger-print" size={24} color="#fff" />
                    <Text style={styles.clockButtonText}>Clock In</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : !hasClockedOut ? (
              <TouchableOpacity
                style={[styles.clockButton, styles.clockOutButton]}
                onPress={handleClockOut}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="exit-outline" size={24} color="#fff" />
                    <Text style={styles.clockButtonText}>Clock Out</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : (
              <View style={styles.completedCard}>
                <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
                <Text style={styles.completedText}>Attendance completed for today</Text>
              </View>
            )}
          </>
        )}
      </View>

      {/* Quick Info */}
      {employee && (
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Employee Info</Text>
          <InfoRow icon="id-card-outline" label="Employee No." value={employee.employee_number} />
          <InfoRow icon="business-outline" label="Company" value={employee.company?.name || '-'} />
          <InfoRow icon="people-outline" label="Department" value={employee.department?.name || '-'} />
          <InfoRow icon="briefcase-outline" label="Position" value={employee.position?.name || '-'} />
          <InfoRow icon="time-outline" label="Shift" value={employee.shift?.name || '-'} />
        </View>
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color="#94a3b8" />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'hadir':
    case 'on_time':
      return { backgroundColor: '#052e16' };
    case 'terlambat':
    case 'late_in':
      return { backgroundColor: '#431407' };
    case 'alpha':
      return { backgroundColor: '#450a0a' };
    case 'izin':
    case 'sakit':
    case 'cuti':
      return { backgroundColor: '#172554' };
    case 'early_in':
      return { backgroundColor: '#1a2e05' };
    default:
      return { backgroundColor: '#1e293b' };
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 14,
    color: '#94a3b8',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f8fafc',
    marginTop: 2,
  },
  logoutButton: {
    padding: 8,
  },
  badge: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  badgeText: {
    color: '#94a3b8',
    fontSize: 12,
  },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
  },
  dateText: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  attendanceCard: {
    marginHorizontal: 20,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: 16,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeBlock: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: '#334155',
  },
  timeLabel: {
    fontSize: 12,
    color: '#94a3b8',
  },
  timeValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f8fafc',
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'center',
    marginBottom: 16,
  },
  statusText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '600',
  },
  clockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 56,
    borderRadius: 14,
  },
  clockInButton: {
    backgroundColor: '#22c55e',
  },
  clockOutButton: {
    backgroundColor: '#f97316',
  },
  clockButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  completedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
    backgroundColor: '#052e16',
    borderRadius: 12,
    padding: 14,
  },
  completedText: {
    color: '#86efac',
    fontSize: 14,
    fontWeight: '500',
  },
  noEmployeeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#451a03',
    borderRadius: 12,
    padding: 14,
  },
  noEmployeeText: {
    color: '#fbbf24',
    fontSize: 13,
    flex: 1,
  },
  infoCard: {
    marginHorizontal: 20,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  infoLabel: {
    color: '#94a3b8',
    fontSize: 13,
    marginLeft: 10,
    flex: 1,
  },
  infoValue: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '500',
  },
});
