import { useEffect, useState } from "react";
import api from "../api/axios";
import { BarCard, LineCard, PieCard } from "../components/Charts";
import { Page, Spinner, StatCard, StatGrid } from "../components/ui";

const AdminAnalytics = () => {
  const [s, setS] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then((res) => setS(res.data)).catch(() => setS({ totals: {} }));
  }, []);

  if (!s) return <Spinner />;
  const t = s.totals;
  const rate = t.applications ? Math.round(((s.applicationsByStatus?.find((x) => x.name === "Selected")?.value || 0) / t.applications) * 100) : 0;

  return (
    <Page title="Analytics" subtitle="Growth, hiring activity and platform health.">
      <StatGrid>
        <StatCard label="Total users" value={(t.students ?? 0) + (t.recruiters ?? 0)} />
        <StatCard label="Applications per job" value={t.jobs ? (t.applications / t.jobs).toFixed(1) : 0} />
        <StatCard label="Selection rate" value={`${rate}%`} />
        <StatCard label="Blocked accounts" value={t.blocked ?? 0} />
      </StatGrid>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <LineCard title="New sign ups (last 6 weeks)" data={s.signupsByWeek} />
        <PieCard title="Applications by status" data={s.applicationsByStatus} />
        <BarCard title="Jobs by type" data={s.jobsByType} />
        <BarCard title="Top jobs by applicants" data={s.topJobs} />
      </div>
    </Page>
  );
};

export default AdminAnalytics;
