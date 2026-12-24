import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import {
  ShieldCheck,
  Users,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  Activity,
  History,
  Lock,
  Search
} from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdminData();
  }, [roleFilter]);

  const loadAdminData = async () => {
    try {
      const [statRes, userRes, logRes, alertRes] = await Promise.all([
        api.getStats(),
        api.getAdminUsers(roleFilter),
        api.getAuditLogs(),
        api.getOutbreakAlerts()
      ]);

      if (statRes.success) setStats(statRes.stats);
      if (userRes.success) setUsersList(userRes.users);
      if (logRes.success) setAuditLogs(logRes.logs);
      if (alertRes.success) setAlerts(alertRes.alerts);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVerification = async (userId, currentStatus) => {
    try {
      const res = await api.verifyUser(userId, !currentStatus);
      if (res.success) {
        setUsersList(usersList.map(u => u._id === userId ? { ...u, isVerified: !currentStatus } : u));
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleToggleAlert = async (alertId) => {
    try {
      const res = await api.toggleAlert(alertId);
      if (res.success) {
        setAlerts(alerts.map(a => a._id === alertId ? { ...a, isActive: res.alert.isActive } : a));
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs sm:text-sm">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Lock className="w-4 h-4" /> System Administrator
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Pashumitra Administrative Control & Security
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Stakeholder verification, outbreak surveillance control, medicine catalog management, and audit logs.
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        {[
          { label: "Animals", val: stats?.animals || 4 },
          { label: "Case Sheets", val: stats?.caseSheets || 3 },
          { label: "Veterinarians", val: stats?.vets || 3 },
          { label: "Pharmacies", val: stats?.suppliers || 3 },
          { label: "Orders", val: stats?.orders || 1 },
          { label: "Alerts", val: stats?.alerts || 2 }
        ].map((s, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-4 border border-slate-200 text-center shadow-2xs">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">{s.label}</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900">{s.val}</span>
          </div>
        ))}
      </div>

      {/* User Verification Directory */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" /> Stakeholder Verification & Management
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review and approve practicing veterinary doctors and licensed pharmacies.
            </p>
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="p-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
          >
            <option value="">All User Roles</option>
            <option value="vet">Veterinarians</option>
            <option value="supplier">Pharmacies / Suppliers</option>
            <option value="farmer">Animal Owners / Pet Owners</option>
            <option value="manufacturer">Manufacturers</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                <th className="pb-3">Name</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Location</th>
                <th className="pb-3">Verification</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usersList.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50">
                  <td className="py-3 font-bold text-slate-800">{u.name}</td>
                  <td className="py-3 text-slate-500 font-mono text-[11px]">{u.email}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-800">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 text-slate-600">{u.location?.district || "Meerut"}, {u.location?.state || "UP"}</td>
                  <td className="py-3">
                    {u.isVerified ? (
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="text-amber-700 font-bold flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Pending
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleToggleVerification(u._id, u.isVerified)}
                      className={`px-3 py-1 rounded-lg font-bold text-[11px] transition ${
                        u.isVerified
                          ? "bg-slate-100 hover:bg-slate-200 text-slate-700"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {u.isVerified ? "Revoke" : "Approve & Verify"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Outbreak Alert Management */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600" /> Outbreak Alert Broadcast Status
        </h3>

        <div className="space-y-3">
          {alerts.map((al) => (
            <div key={al._id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900">{al.diseaseName}</span>
                <span className="text-xs text-slate-500 ml-2">({al.district}, {al.state}) • Spike: +{al.percentageSurge}%</span>
              </div>

              <button
                onClick={() => handleToggleAlert(al._id)}
                className={`px-3.5 py-1.5 rounded-xl font-bold text-xs ${
                  al.isActive ? "bg-rose-600 text-white" : "bg-slate-200 text-slate-700"
                }`}
              >
                {al.isActive ? "Active (Broadcast On)" : "Deactivated"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* System Audit Log */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <History className="w-4 h-4 text-slate-600" /> System Activity & Audit Trail
        </h3>
        <p className="text-xs text-slate-500">Immutable record of logins, case uploads, and transactions.</p>

        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                <th className="pb-2">Action</th>
                <th className="pb-2">Actor</th>
                <th className="pb-2">IP Address</th>
                <th className="pb-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50 font-mono text-[11px]">
                  <td className="py-2.5 font-bold text-emerald-800">{log.action}</td>
                  <td className="py-2.5 text-slate-700">{log.performedByName || "System"}</td>
                  <td className="py-2.5 text-slate-500">{log.ipAddress}</td>
                  <td className="py-2.5 text-slate-400">{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
