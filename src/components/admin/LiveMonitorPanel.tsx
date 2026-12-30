"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
  Download,
  Bell,
  Send,
  RefreshCw,
  CheckCircle2,
  UserCheck,
  Loader2,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { api, formatRelativeTime } from "@/lib/api";
import { Pagination, paginateItems } from "@/components/Pagination";
import type { LiveAnalyticsPayload, UserRole } from "@/types";

interface LiveMonitorPanelProps {
  token: string;
  userRole: UserRole;
}

export function LiveMonitorPanel({ token, userRole }: LiveMonitorPanelProps) {
  const [data, setData] = useState<LiveAnalyticsPayload | null>(null);
  const [subStats, setSubStats] = useState({ customerSubscribers: 0, adminSubscribers: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [visitorFilter, setVisitorFilter] = useState<"all" | "online" | "installed">("all");
  const [visitorsPage, setVisitorsPage] = useState(1);
  const [activityPage, setActivityPage] = useState(1);
  const [clearingLogs, setClearingLogs] = useState(false);

  // Push broadcast form (defaults to "all" so broadcasts reach both clients & admins)
  const [target, setTarget] = useState<"customers" | "admins" | "all">("all");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("/shop");
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<string | null>(null);

  const loadLive = useCallback(async () => {
    setLoading(true);
    try {
      const [liveRes, notifRes] = await Promise.all([
        api.getLiveAnalytics(token),
        api.getNotificationStats(token),
      ]);
      setData({
        summary: liveRes.summary,
        onlineVisitors: liveRes.onlineVisitors,
        recentVisitors: liveRes.recentVisitors,
        recentActivity: liveRes.recentActivity,
      });
      setSubStats({
        customerSubscribers: notifRes.customerSubscribers,
        adminSubscribers: notifRes.adminSubscribers,
      });
      setLoadError(null);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load live visitor analytics"
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadLive();
    const timer = setInterval(() => void loadLive(), 15_000);
    return () => clearInterval(timer);
  }, [loadLive]);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSendResult(null);
    try {
      const res = await api.sendPushBroadcast(token, {
        target,
        title: title.trim(),
        body: body.trim(),
        url: url.trim() || "/shop",
      });
      setSendResult(res.message);
      setTitle("");
      setBody("");
      void loadLive();
    } catch (err) {
      setSendResult(err instanceof Error ? err.message : "Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  const handleClearAllLogs = async () => {
    if (!confirm("Delete all current admin audit logs?")) return;
    setClearingLogs(true);
    try {
      await api.clearActivityLogs(token);
      setData((prev) => (prev ? { ...prev, recentActivity: [] } : prev));
      setActivityPage(1);
    } finally {
      setClearingLogs(false);
    }
  };

  const handleDeleteOneLog = async (id: string) => {
    await api.deleteActivityLog(token, id);
    setData((prev) =>
      prev
        ? { ...prev, recentActivity: prev.recentActivity.filter((a) => a._id !== id) }
        : prev
    );
  };

  const renderDeviceIcon = (type: "mobile" | "tablet" | "desktop") => {
    if (type === "mobile") return <Smartphone className="h-4 w-4 text-[#006B38]" />;
    if (type === "tablet") return <Tablet className="h-4 w-4 text-[#659B34]" />;
    return <Monitor className="h-4 w-4 text-[#52665A]" />;
  };

  const isOnlineNow = (lastSeenAt: string) =>
    Date.now() - new Date(lastSeenAt).getTime() <= 90_000;

  const displayedVisitors = (data?.recentVisitors ?? []).filter((v) => {
    if (visitorFilter === "online") return isOnlineNow(v.lastSeenAt);
    if (visitorFilter === "installed") return v.appInstalled;
    return true;
  });

  return (
    <div className="space-y-5">
      {loadError && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#E8322E]/30 bg-[#E8322E]/5 px-4 py-3 text-xs font-semibold text-[#B81D1A]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}
      {/* Live KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
              Online Now
            </p>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#006B38] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#006B38]" />
            </span>
          </div>
          <p className="mt-1 text-2xl font-extrabold text-[#006B38]">
            {data?.summary.onlineNow ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52665A]">Active in last 90s</p>
        </div>

        <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
            Visits Today
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#112218]">
            {data?.summary.todayVisitors ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52665A]">
            {data?.summary.totalUniqueVisitors ?? 0} total unique
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
            App Downloads
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#659B34]">
            {data?.summary.totalAppDownloads ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52665A]">Installed PWA users</p>
        </div>

        <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
            Push Subscribers
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#112218]">
            {subStats.customerSubscribers + subStats.adminSubscribers}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52665A]">
            {subStats.customerSubscribers} clients · {subStats.adminSubscribers} admins
          </p>
        </div>
      </div>

      {/* Live Visitors Table */}
      <div className="overflow-hidden rounded-3xl border border-[#DCE8DD] bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4ECE5] px-5 py-4">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#006B38]" />
            <div>
              <h2 className="text-sm font-bold text-[#112218]">
                Live Visitors, Locations &amp; App Installs
              </h2>
              <p className="text-[11px] text-[#52665A]">
                Auto-refreshes every 15s · IP address, location &amp; active page
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] p-0.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "online", label: "Online" },
                  { id: "installed", label: "App Installed" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setVisitorFilter(f.id);
                    setVisitorsPage(1);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    visitorFilter === f.id
                      ? "bg-[#006B38] text-white"
                      : "text-[#52665A] hover:text-[#112218]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void loadLive()}
              className="flex h-8 items-center gap-1.5 rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] px-3 text-xs font-bold text-[#112218]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {displayedVisitors.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#52665A]">
            No matching visitor sessions yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4ECE5] bg-[#F8FAF7] text-[10px] font-bold tracking-wide text-[#52665A] uppercase">
                <tr>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">IP Address</th>
                  <th className="px-4 py-3">Page</th>
                  <th className="px-4 py-3">Device / App</th>
                  <th className="px-4 py-3 text-right">Last Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF4EF]">
                {paginateItems(displayedVisitors, visitorsPage, 8).map((v) => {
                  const online = isOnlineNow(v.lastSeenAt);
                  const locationStr =
                    v.city && v.city !== "Unknown"
                      ? `${v.city}${v.region ? `, ${v.region}` : ""}, ${v.country}`
                      : v.country || "Unknown";

                  return (
                    <tr key={v._id} className="hover:bg-[#F8FAF7]/70">
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            online
                              ? "bg-[#006B38]/12 text-[#006B38]"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              online ? "bg-[#006B38]" : "bg-gray-400"
                            }`}
                          />
                          {online ? "Online" : "Visited"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#112218]">
                        {locationStr}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#52665A]">
                        {v.ipAddress}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#006B38]">
                        {v.currentPath}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {renderDeviceIcon(v.deviceType)}
                          <span className="capitalize text-[#52665A]">{v.deviceType}</span>
                          {v.appInstalled && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#659B34]/15 px-2 py-0.5 text-[10px] font-bold text-[#3D631B]">
                              <Download className="h-3 w-3" />
                              App
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-[11px] text-[#52665A]">
                        {formatRelativeTime(v.lastSeenAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="border-t border-[#EFF4EF] p-3">
              <Pagination
                currentPage={visitorsPage}
                totalItems={displayedVisitors.length}
                pageSize={8}
                onPageChange={setVisitorsPage}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom 2-Column Grid: Push Broadcast + Admin Audit Log */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Push Notification Broadcast */}
        <form
          onSubmit={handleBroadcast}
          className="space-y-3.5 rounded-3xl border border-[#DCE8DD] bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#006B38]/10 text-[#006B38]">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#112218]">
                Send Mobile Push Notification
              </h3>
              <p className="text-[11px] text-[#52665A]">
                Delivers directly to subscribed PWA phones &amp; desktops
              </p>
            </div>
          </div>

          {sendResult && (
            <div className="flex items-center gap-2 rounded-xl border border-[#006B38]/25 bg-[#006B38]/8 px-3 py-2 text-xs font-semibold text-[#006B38]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{sendResult}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                {
                  id: "all",
                  label: `Everyone (${subStats.customerSubscribers + subStats.adminSubscribers})`,
                },
                { id: "customers", label: `Clients (${subStats.customerSubscribers})` },
                { id: "admins", label: `Admins (${subStats.adminSubscribers})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTarget(opt.id)}
                className={`h-9 rounded-xl border text-[11px] font-bold transition ${
                  target === opt.id
                    ? "border-[#006B38] bg-[#006B38] text-white"
                    : "border-[#DCE8DD] bg-[#F8FAF7] text-[#52665A]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Notification Title (e.g. Fresh Shipment Just Arrived!)"
            className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
          />

          <textarea
            rows={2}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Message body (e.g. Jollof Pepper Mix Hot & White Corn Pap packs are back in stock!)"
            className="w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] p-3 text-sm outline-none focus:border-[#006B38] focus:bg-white"
          />

          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Target link when tapped (e.g. /shop)"
            className="h-10 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 font-mono text-xs outline-none focus:border-[#006B38] focus:bg-white"
          />

          <button
            type="submit"
            disabled={sending}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] text-xs font-bold text-white shadow-xs transition hover:bg-[#00522A] disabled:opacity-60"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send Push Notification
          </button>
        </form>

        {/* Admin Action Audit Log (with Admin-Only Clear/Delete) */}
        <div className="rounded-3xl border border-[#DCE8DD] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2 border-b border-[#E4ECE5] pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#006B38]" />
              <div>
                <h3 className="text-sm font-bold text-[#112218]">
                  Admin Action Audit Log
                </h3>
                <p className="text-[11px] text-[#52665A]">
                  Every action taken across inventory, orders, links &amp; slides
                </p>
              </div>
            </div>
            {userRole === "admin" && (data?.recentActivity.length ?? 0) > 0 && (
              <button
                type="button"
                disabled={clearingLogs}
                onClick={() => void handleClearAllLogs()}
                className="flex h-8 shrink-0 items-center gap-1 rounded-xl border border-[#E8322E]/30 bg-[#E8322E]/5 px-2.5 text-[11px] font-bold text-[#B81D1A] transition hover:bg-[#E8322E]/10 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {clearingLogs ? "Clearing..." : "Clear Logs"}
              </button>
            )}
          </div>

          <div className="mt-3 space-y-2">
            {!data?.recentActivity.length ? (
              <p className="py-6 text-center text-xs text-[#52665A]">
                No admin actions logged yet.
              </p>
            ) : (
              <>
                {paginateItems(data.recentActivity, activityPage, 6).map((act) => (
                  <div
                    key={act._id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#EFF4EF] bg-[#F8FAF7] px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 font-bold text-[#112218]">
                        <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#006B38]" />
                        {act.actorName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#52665A]">{act.summary}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-[10px] text-[#52665A]">
                        {formatRelativeTime(act.createdAt)}
                      </span>
                      {userRole === "admin" && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteOneLog(act._id)}
                          aria-label="Delete log entry"
                          className="rounded-lg p-1 text-[#52665A] hover:bg-red-50 hover:text-[#E8322E]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <Pagination
                  currentPage={activityPage}
                  totalItems={data.recentActivity.length}
                  pageSize={6}
                  onPageChange={setActivityPage}
                  className="mt-3"
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
