import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { BarCard, PieCard } from "../components/Charts";
import StatusBadge from "../components/StatusBadge";
import { Card, Page, Spinner, StatCard, StatGrid } from "../components/ui";

const AdminDashboard = () => {
  const [s, setS] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then((res) => setS(res.data)).catch(() => setS({ totals: {}, usersByRole: [], topJobs: [], recentUsers: [] }));
  }, []);

  if (!s) return <Spinner />;
  const t = s.totals;

  return (
    <Page title="Admin Dashboard" subtitle="Platform overview.">
      <StatGrid>
        <StatCard label="Students" value={t.students ?? 0} />
        <StatCard label="Recruiters" value={t.recruiters ?? 0} hint={`${t.pendingRecruiters ?? 0} pending verification`} />
        <StatCard label="Jobs" value={t.jobs ?? 0} hint={`${t.openJobs ?? 0} open`} />
        <StatCard label="Applications" value={t.applications ?? 0} hint={`${t.interviews ?? 0} interviews`} />
      </StatGrid>

      {t.pendingRecruiters > 0 && (
        <Card className="mb-6 !border-yellow-500/40 flex justify-between items-center gap-3 flex-wrap">
          <p className="text-yellow-700 dark:text-yellow-300 text-sm">{t.pendingRecruiters} recruiter account(s) are waiting for verification.</p>
          <Link to="/admin/recruiters" className="text-accent text-sm">Review now</Link>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        <PieCard title="Users by role" data={s.usersByRole} />
        <BarCard title="Top jobs by applicants" data={s.topJobs} />
      </div>

      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-fg">Recent sign ups</h2>
          <Link to="/admin/users" className="text-sm text-accent">Manage users</Link>
        </div>
        <div className="flex flex-col gap-3">
          {s.recentUsers.map((u) => (
            <div key={u.id} className="flex justify-between items-center gap-3 flex-wrap">
              <div>
                <p className="text-fg font-medium">{u.name}</p>
                <p className="text-xs text-muted">{u.email}</p>
              </div>
              <span className="text-xs uppercase tracking-wide text-muted">{u.role}</span>
              <StatusBadge status={u.blocked ? "Blocked" : "Active"} />
            </div>
          ))}
        </div>
      </Card>
    </Page>
  );
};

export default AdminDashboard;
