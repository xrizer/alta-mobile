import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { getAttendances } from '../api/attendance';
import type { AttendanceResponse } from '../types';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function AttendanceScreen() {
  const { employee } = useAuth();
  const [attendances, setAttendances] = useState<AttendanceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchAttendances = useCallback(
    async (pageNum: number = 1, append: boolean = false) => {
      if (!employee) {
        setLoading(false);
        return;
      }
      try {
        const res = await getAttendances({
          employee_id: employee.id,
          month: selectedMonth,
          year: selectedYear,
          page: pageNum,
          limit: 31,
        });
        const newData = res.data.data || [];
        setAttendances(append ? [...attendances, ...newData] : newData);
        setTotalPages(res.data.total_pages);
        setPage(pageNum);
      } catch {
        // ignore
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [employee, selectedMonth, selectedYear, attendances]
  );

  useEffect(() => {
    setLoading(true);
    setAttendances([]);
    fetchAttendances(1);
  }, [employee, selectedMonth, selectedYear]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAttendances(1);
    setRefreshing(false);
  }, [fetchAttendances]);

  function changeMonth(delta: number) {
    let newMonth = selectedMonth + delta;
    let newYear = selectedYear;
    if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    }
    setSelectedMonth(newMonth);
    setSelectedYear(newYear);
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

  function formatDate(dateStr: string): string {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  }

  function getStatusColor(status: string): string {
    switch (status) {
      case 'hadir':
      case 'on_time':
        return '#22c55e';
      case 'terlambat':
      case 'late_in':
        return '#f97316';
      case 'alpha':
        return '#ef4444';
      case 'izin':
      case 'sakit':
      case 'cuti':
        return '#3b82f6';
      case 'early_in':
        return '#a3e635';
      default:
        return '#94a3b8';
    }
  }

  function getStatusIcon(status: string): string {
    switch (status) {
      case 'hadir':
      case 'on_time':
        return 'checkmark-circle';
      case 'terlambat':
      case 'late_in':
        return 'warning';
      case 'alpha':
        return 'close-circle';
      case 'izin':
        return 'document-text';
      case 'sakit':
        return 'medkit';
      case 'cuti':
        return 'airplane';
      case 'early_in':
        return 'time';
      default:
        return 'help-circle';
    }
  }

  const renderItem = ({ item }: { item: AttendanceResponse }) => (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <Text style={styles.cardDate}>{formatDate(item.date)}</Text>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
      </View>
      <View style={styles.cardCenter}>
        <View style={styles.timeContainer}>
          <View style={styles.timeItem}>
            <Ionicons name="log-in-outline" size={14} color="#22c55e" />
            <Text style={styles.timeText}>{formatTime(item.clock_in)}</Text>
          </View>
          <View style={styles.timeItem}>
            <Ionicons name="log-out-outline" size={14} color="#f97316" />
            <Text style={styles.timeText}>{formatTime(item.clock_out)}</Text>
          </View>
        </View>
        {item.notes ? (
          <Text style={styles.notes} numberOfLines={1}>
            {item.notes}
          </Text>
        ) : null}
      </View>
      <View style={styles.cardRight}>
        <Ionicons
          name={getStatusIcon(item.status) as any}
          size={18}
          color={getStatusColor(item.status)}
        />
        <Text style={[styles.statusLabel, { color: getStatusColor(item.status) }]}>
          {item.status}
        </Text>
      </View>
    </View>
  );

  // Summary counts
  const hadirCount = attendances.filter(a => ['hadir', 'on_time', 'early_in'].includes(a.status)).length;
  const lateCount = attendances.filter(a => ['terlambat', 'late_in'].includes(a.status)).length;
  const absentCount = attendances.filter(a => a.status === 'alpha').length;
  const leaveCount = attendances.filter(a => ['izin', 'sakit', 'cuti'].includes(a.status)).length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Attendance History</Text>
      </View>

      {/* Month Selector */}
      <View style={styles.monthSelector}>
        <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.monthArrow}>
          <Ionicons name="chevron-back" size={22} color="#f8fafc" />
        </TouchableOpacity>
        <Text style={styles.monthText}>
          {MONTHS[selectedMonth - 1]} {selectedYear}
        </Text>
        <TouchableOpacity onPress={() => changeMonth(1)} style={styles.monthArrow}>
          <Ionicons name="chevron-forward" size={22} color="#f8fafc" />
        </TouchableOpacity>
      </View>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <SummaryItem label="Present" count={hadirCount} color="#22c55e" />
        <SummaryItem label="Late" count={lateCount} color="#f97316" />
        <SummaryItem label="Absent" count={absentCount} color="#ef4444" />
        <SummaryItem label="Leave" count={leaveCount} color="#3b82f6" />
      </View>

      {/* List */}
      {loading ? (
        <ActivityIndicator color="#3b82f6" style={{ marginTop: 40 }} />
      ) : !employee ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="information-circle-outline" size={48} color="#f59e0b" />
          <Text style={styles.emptyText}>No employee profile found</Text>
        </View>
      ) : attendances.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={48} color="#64748b" />
          <Text style={styles.emptyText}>No attendance records</Text>
          <Text style={styles.emptySubtext}>
            No records found for {MONTHS[selectedMonth - 1]} {selectedYear}
          </Text>
        </View>
      ) : (
        <FlatList
          data={attendances}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#94a3b8" />
          }
          ListFooterComponent={
            loadingMore ? <ActivityIndicator color="#3b82f6" style={{ padding: 16 }} /> : null
          }
        />
      )}
    </View>
  );
}

function SummaryItem({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={[styles.summaryCount, { color }]}>{count}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f8fafc',
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 16,
  },
  monthArrow: {
    padding: 6,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f8fafc',
    minWidth: 160,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 8,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  summaryCount: {
    fontSize: 20,
    fontWeight: '700',
  },
  summaryLabel: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  cardLeft: {
    alignItems: 'center',
    marginRight: 14,
    width: 48,
  },
  cardDate: {
    fontSize: 13,
    color: '#f8fafc',
    fontWeight: '600',
    textAlign: 'center',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 4,
  },
  cardCenter: {
    flex: 1,
  },
  timeContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  timeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 13,
    color: '#cbd5e1',
  },
  notes: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  cardRight: {
    alignItems: 'center',
    marginLeft: 10,
    gap: 2,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 13,
    color: '#64748b',
  },
});
