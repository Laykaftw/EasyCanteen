import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from "react-native";
import Svg, { G, Rect, Text as SvgText } from "react-native-svg";
import { colors, spacing, typography } from "../../utils/theme";
import { useAuth } from "../../services/AuthContext";
import { Header } from "../../components/ui/Header";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { SupabaseAdminRepository } from "../../repositories/SupabaseRepository";

const adminRepo = new SupabaseAdminRepository();

type StatusCounts = {
  pending: number;
  submitted: number;
  fulfilled: number;
  rejected: number;
  other: number;
};

type AnalyticsData = {
  users: number;
  chefs: number;
  totalOrders: number;
  statusCounts: StatusCounts;
  topItems: Array<{ name: string; count: number }>;
  ordersByDate: Array<{ date: string; count: number }>;
};

type RangeFilter = "7d" | "30d" | "all";
type StatusFilter = "all" | "pending" | "submitted" | "fulfilled" | "rejected";

type ChartDatum = {
  label: string;
  value: number;
};

const BarChart = ({
  data,
  height = 160,
  color = colors.primary,
}: {
  data: ChartDatum[];
  height?: number;
  color?: string;
}) => {
  const [width, setWidth] = useState(0);
  const maxValue = Math.max(1, ...data.map((d) => d.value));
  const barGap = 10;
  const labelPadding = 16;
  const chartHeight = Math.max(60, height);

  const barWidth =
    data.length > 0
      ? (Math.max(0, width - barGap * (data.length - 1)) / data.length)
      : 0;

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ height: chartHeight }}
    >
      {width > 0 && data.length > 0 ? (
        <Svg width={width} height={chartHeight}>
          {data.map((d, index) => {
            const barHeight = Math.max(
              2,
              (d.value / maxValue) * (chartHeight - labelPadding),
            );
            const x = index * (barWidth + barGap);
            const y = chartHeight - barHeight;
            return (
              <G key={`${d.label}-${index}`}>
                <Rect x={x} y={y} width={barWidth} height={barHeight} rx={4} fill={color} />
                <SvgText
                  x={x + barWidth / 2}
                  y={Math.max(12, y - 4)}
                  fontSize="10"
                  fill={colors.gray600}
                  textAnchor="middle"
                >
                  {d.value}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      ) : (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={[typography.small, { color: colors.gray500 }]}>No data</Text>
        </View>
      )}
    </View>
  );
};

export const AnalyticsScreen = () => {
  const { signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [orders, setOrders] = useState<
    Array<{ menuDate: string; status: string; items: any }>
  >([]);
  const [rangeFilter, setRangeFilter] = useState<RangeFilter>("7d");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const buildAnalytics = (
    orders: Array<{ menuDate: string; status: string; items: any }>,
  ) => {
    const statusCounts: StatusCounts = {
      pending: 0,
      submitted: 0,
      fulfilled: 0,
      rejected: 0,
      other: 0,
    };
    const itemCounts: Record<string, number> = {};
    const dateCounts: Record<string, number> = {};

    for (const order of orders) {
      const status = (order.status || "other").toLowerCase();
      if (status in statusCounts) {
        statusCounts[status as keyof StatusCounts] += 1;
      } else {
        statusCounts.other += 1;
      }

      const dateKey = order.menuDate;
      if (dateKey) {
        dateCounts[dateKey] = (dateCounts[dateKey] ?? 0) + 1;
      }

      if (Array.isArray(order.items)) {
        for (const item of order.items) {
          const name = item?.name || item?.title || "Item";
          const qty = Number(item?.qty ?? 1);
          itemCounts[name] =
            (itemCounts[name] ?? 0) + (Number.isFinite(qty) ? qty : 1);
        }
      }
    }

    const topItems = Object.entries(itemCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const ordersByDate = Object.entries(dateCounts)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 7);

    return { statusCounts, topItems, ordersByDate };
  };

  const load = useCallback(async () => {
    const [users, chefs, preorders] = await Promise.all([
      adminRepo.getUserCount(),
      adminRepo.getChefCount(),
      adminRepo.getAllPreorders(),
    ]);

    setOrders(
      (preorders ?? []).map((order) => ({
        menuDate: order.menuDate,
        status: order.status,
        items: order.items,
      })),
    );

    const analytics = buildAnalytics(preorders ?? []);

    setData({
      users,
      chefs,
      totalOrders: preorders?.length ?? 0,
      statusCounts: analytics.statusCounts,
      topItems: analytics.topItems,
      ordersByDate: analytics.ordersByDate,
    });
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        await load();
      } catch (e) {
        console.error("[AnalyticsScreen] load error", e);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const cutoffDays =
      rangeFilter === "7d" ? 7 : rangeFilter === "30d" ? 30 : null;
    const cutoff = cutoffDays
      ? new Date(now.getTime() - cutoffDays * 24 * 60 * 60 * 1000)
      : null;

    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (!cutoff) return true;
      const orderDate = new Date(order.menuDate);
      return !isNaN(orderDate.getTime()) && orderDate >= cutoff;
    });
  }, [orders, rangeFilter, statusFilter]);

  useEffect(() => {
    if (!data) return;
    const analytics = buildAnalytics(filteredOrders);
    setData((prev) =>
      prev
        ? {
            ...prev,
            totalOrders: filteredOrders.length,
            statusCounts: analytics.statusCounts,
            topItems: analytics.topItems,
            ordersByDate: analytics.ordersByDate,
          }
        : prev,
    );
  }, [filteredOrders]);

  const statusSeries: ChartDatum[] = useMemo(() => {
    if (!data) return [];
    return [
      { label: "Pending", value: data.statusCounts.pending },
      { label: "Submitted", value: data.statusCounts.submitted },
      { label: "Fulfilled", value: data.statusCounts.fulfilled },
      { label: "Rejected", value: data.statusCounts.rejected },
    ];
  }, [data]);

  const topItemSeries: ChartDatum[] = useMemo(() => {
    return (data?.topItems ?? []).map((item) => ({
      label: item.name,
      value: item.count,
    }));
  }, [data]);

  const ordersByDateSeries: ChartDatum[] = useMemo(() => {
    return (data?.ordersByDate ?? []).map((row) => ({
      label: row.date,
      value: row.count,
    }));
  }, [data]);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
        <Header
          title="Analytics"
          right={
            <Button title="Logout" variant="ghost" onPress={handleLogout} />
          }
        />
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray50 }}>
      <Header
        title="Analytics"
        subtitle="Performance overview"
        right={<Button title="Logout" variant="ghost" onPress={handleLogout} />}
      />

      <ScrollView
        contentContainerStyle={{ padding: spacing.lg }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
          />
        }
      >
        <Card>
          <Text
            style={[
              typography.bodyBold,
              { color: colors.gray900, marginBottom: spacing.md },
            ]}
          >
            Filters
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: spacing.sm,
              marginBottom: spacing.md,
            }}
          >
            <Button
              title="Last 7 days"
              variant={rangeFilter === "7d" ? "primary" : "ghost"}
              onPress={() => setRangeFilter("7d")}
            />
            <Button
              title="Last 30 days"
              variant={rangeFilter === "30d" ? "primary" : "ghost"}
              onPress={() => setRangeFilter("30d")}
            />
            <Button
              title="All time"
              variant={rangeFilter === "all" ? "primary" : "ghost"}
              onPress={() => setRangeFilter("all")}
            />
          </View>
          <View
            style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}
          >
            <Button
              title="All"
              variant={statusFilter === "all" ? "primary" : "ghost"}
              onPress={() => setStatusFilter("all")}
            />
            <Button
              title="Pending"
              variant={statusFilter === "pending" ? "primary" : "ghost"}
              onPress={() => setStatusFilter("pending")}
            />
            <Button
              title="Submitted"
              variant={statusFilter === "submitted" ? "primary" : "ghost"}
              onPress={() => setStatusFilter("submitted")}
            />
            <Button
              title="Fulfilled"
              variant={statusFilter === "fulfilled" ? "primary" : "ghost"}
              onPress={() => setStatusFilter("fulfilled")}
            />
            <Button
              title="Rejected"
              variant={statusFilter === "rejected" ? "primary" : "ghost"}
              onPress={() => setStatusFilter("rejected")}
            />
          </View>
        </Card>

        <Card>
          <Text
            style={[
              typography.bodyBold,
              { color: colors.gray900, marginBottom: spacing.md },
            ]}
          >
            Overview
          </Text>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: spacing.sm,
            }}
          >
            <Text style={[typography.body, { color: colors.gray700 }]}>
              Total orders
            </Text>
            <Text style={[typography.bodyBold, { color: colors.gray900 }]}>
              {data?.totalOrders ?? 0}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: spacing.sm,
            }}
          >
            <Text style={[typography.body, { color: colors.gray700 }]}>
              Total students
            </Text>
            <Text style={[typography.bodyBold, { color: colors.gray900 }]}>
              {data?.users ?? 0}
            </Text>
          </View>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={[typography.body, { color: colors.gray700 }]}>
              Chef accounts
            </Text>
            <Text style={[typography.bodyBold, { color: colors.gray900 }]}>
              {data?.chefs ?? 0}
            </Text>
          </View>
        </Card>

        <Card>
          <Text
            style={[
              typography.bodyBold,
              { color: colors.gray900, marginBottom: spacing.md },
            ]}
          >
            Status breakdown
          </Text>
          <BarChart data={statusSeries} color={colors.primary} height={140} />
          <View style={{ marginTop: spacing.sm }}>
            {statusSeries.map((row) => (
              <View
                key={row.label}
                style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}
              >
                <Text style={[typography.small, { color: colors.gray700 }]}>{row.label}</Text>
                <Text style={[typography.smallBold, { color: colors.gray900 }]}>{row.value}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card>
          <Text style={[typography.bodyBold, { color: colors.gray900, marginBottom: spacing.md }]}>
            Top items
          </Text>
          {topItemSeries.length > 0 ? (
            <>
              <BarChart data={topItemSeries} color={colors.secondary} height={160} />
              <View style={{ marginTop: spacing.sm }}>
                {topItemSeries.map((row) => (
                  <View
                    key={row.label}
                    style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}
                  >
                    <Text style={[typography.small, { color: colors.gray700 }]}>{row.label}</Text>
                    <Text style={[typography.smallBold, { color: colors.gray900 }]}>{row.value}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <Text style={[typography.body, { color: colors.gray600 }]}>No item data yet.</Text>
          )}
        </Card>

        <Card>
          <Text style={[typography.bodyBold, { color: colors.gray900, marginBottom: spacing.md }]}>
            Orders by date (latest 7)
          </Text>
          {ordersByDateSeries.length > 0 ? (
            <>
              <BarChart data={ordersByDateSeries} color={colors.primary} height={160} />
              <View style={{ marginTop: spacing.sm }}>
                {ordersByDateSeries.map((row) => (
                  <View
                    key={row.label}
                    style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}
                  >
                    <Text style={[typography.small, { color: colors.gray700 }]}>
                      {new Date(row.label).toLocaleDateString()}
                    </Text>
                    <Text style={[typography.smallBold, { color: colors.gray900 }]}>{row.value}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <Text style={[typography.body, { color: colors.gray600 }]}>No order data yet.</Text>
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};
