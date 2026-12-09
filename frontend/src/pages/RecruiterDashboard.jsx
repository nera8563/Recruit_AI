import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { Button } from "../components/Button";
import { BarCard, PieCard } from "../components/Charts";
import StatusBadge from "../components/StatusBadge";
import { Card, Page, Spinner, StatCard, StatGrid, btnPrimary } from "../components/ui";

const RecruiterDashboard = () => {
  const [s, setS] = useState(null);

  useEffect(() => {
    api.get("/recruiter/stats").then((res) => setS(res.data)).catch(() => setS({ perJob: [], byStatus: [], recent: [] }));
  }, []);

  if (!s) return <Spinner />;

  return (
    <Page
      title="Recruiter Dashboard"
      subtitle="Your hiring pipeline at a glance."
      action={<Button asChild className={btnPrimary}><Link to="/recruiter/jobs/new">Post New Job</Link></Button>}
    >
      {s.verified === false && (
        <Card className="mb-6 !border-yellow-500/40">
          <p className="text-yellow-700 dark:text-yellow-300 text-sm">
            Your account is waiting for admin verification. You can complete your company profile now, and post jobs as soon as an admin verifies you.
          </p>
        </Card>
      )}

      <StatGrid>
        <StatCard label="Jobs posted" value={s.totalJobs ?? 0} hint={`${s.openJobs ?? 0} open`} />
        <StatCard label="Total applicants" value={s.totalApplicants ?? 0} />
        <StatCard label="Shortlisted" value={s.shortlisted ?? 0} hint={`${s.selected ?? 0} selected`} />
        <StatCard label="Upcoming interviews" value={s.upcomingInterviews ?? 0} />
      </StatGrid>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        <BarCard title="Applicants per job" data={s.perJob} />
        <PieCard title="Applicants by status" data={s.byStatus} />
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-fg mb-4">Recent applicants</h2>
        <div className="flex flex-col gap-3">
          {s.recent.map((a) => (
            <Link key={a.id} to={`/recruiter/applicants/${a.id}`} className="flex justify-between items-center gap-3 flex-wrap hover:bg-surface-2 rounded-xl p-2 -m-2">
              <div>
                <p className="text-fg font-medium">{a.name}</p>
                <p className="text-xs text-muted">{a.jobTitle}, {a.matchScore}% match</p>
              </div>
              <StatusBadge status={a.status} />
            </Link>
          ))}
        </div>
      </Card>
    </Page>
  );
};

export default RecruiterDashboard;
