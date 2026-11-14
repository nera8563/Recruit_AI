import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import { Card, Empty, Page, Spinner, btnGhost, btnPrimary } from "../components/ui";

const ManageRecruiters = () => {
  const [list, setList] = useState(null);

  const load = () => api.get("/admin/users?role=recruiter").then((res) => setList(res.data.users)).catch(() => setList([]));

  useEffect(() => {
    load();
  }, []);

  const act = async (fn, okMsg) => {
    try {
      await fn();
      toast.success(okMsg);
      load();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Action failed.");
    }
  };

  if (!list) return <Spinner />;
  const pending = list.filter((r) => !r.verified);
  const verified = list.filter((r) => r.verified);

  const Row = ({ r }) => (
    <Card className="!p-5 flex justify-between items-center gap-4 flex-wrap">
      <div>
        <div className="flex items-center gap-3 flex-wrap">
          <h3 className="text-lg font-semibold text-fg">{r.name}</h3>
          <StatusBadge status={r.blocked ? "Blocked" : r.verified ? "Verified" : "Pending"} />
        </div>
        <p className="text-sm text-muted">{r.company || "No company"}, {r.email}</p>
      </div>
      <div className="flex gap-2 flex-wrap">
        {r.verified ? (
          <Button onClick={() => act(() => api.post(`/admin/users/${r.id}/verify`, { verified: false }), "Verification removed.")} className={btnGhost}>Remove verification</Button>
        ) : (
          <Button onClick={() => act(() => api.post(`/admin/users/${r.id}/verify`, { verified: true }), "Recruiter verified.")} className={btnPrimary}>Verify</Button>
        )}
        <Button onClick={() => act(() => api.post(`/admin/users/${r.id}/block`, { blocked: !r.blocked }), r.blocked ? "Unblocked." : "Blocked.")} className={btnGhost}>
          {r.blocked ? "Unblock" : "Block"}
        </Button>
      </div>
    </Card>
  );

  return (
    <Page title="Manage Recruiters" subtitle="Verify recruiters before students trust their listings.">
      <h2 className="text-xl font-semibold text-fg mb-4">Pending verification ({pending.length})</h2>
      <div className="flex flex-col gap-4 mb-10">
        {pending.length === 0 ? <Empty text="No recruiters are waiting for verification." /> : pending.map((r) => <Row key={r.id} r={r} />)}
      </div>
      <h2 className="text-xl font-semibold text-fg mb-4">Verified ({verified.length})</h2>
      <div className="flex flex-col gap-4">
        {verified.map((r) => <Row key={r.id} r={r} />)}
      </div>
    </Page>
  );
};

export default ManageRecruiters;
