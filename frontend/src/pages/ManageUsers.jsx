import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import { Card, Empty, Field, Page, Spinner, btnDanger, btnGhost } from "../components/ui";

const ManageUsers = () => {
  const [users, setUsers] = useState(null);
  const [role, setRole] = useState("student");
  const [q, setQ] = useState("");

  const load = () => api.get(`/admin/users?role=${role}`).then((res) => setUsers(res.data.users)).catch(() => setUsers([]));

  useEffect(() => {
    setUsers(null);
    load();
  }, [role]);

  const toggleBlock = async (u) => {
    try {
      const res = await api.post(`/admin/users/${u.id}/block`, { blocked: !u.blocked });
      toast.success(res.data.message);
      load();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Action failed.");
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name}? This also removes their applications.`)) return;
    try {
      await api.delete(`/admin/users/${u.id}`);
      toast.success("User deleted.");
      load();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Action failed.");
    }
  };

  const visible = (users || []).filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <Page title="Manage Users" subtitle="Block or remove accounts.">
      <div className="flex gap-4 flex-wrap items-end mb-6">
        <Field label="Show" name="role" as="select" options={["student", "recruiter", "admin"]} value={role} onChange={(e) => setRole(e.target.value)} className="w-44" />
        <Field label="Search" name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or email" className="w-72 max-sm:w-full" />
      </div>

      {!users ? (
        <Spinner />
      ) : visible.length === 0 ? (
        <Empty text="No users found." />
      ) : (
        <Card className="!p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-muted border-b border-line">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Joined</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id} className="border-b border-line last:border-0">
                  <td className="p-4 text-fg">{u.name}</td>
                  <td className="p-4 text-muted">{u.email}</td>
                  <td className="p-4 text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="p-4"><StatusBadge status={u.blocked ? "Blocked" : "Active"} /></td>
                  <td className="p-4">
                    {u.role !== "admin" && (
                      <div className="flex gap-2 justify-end">
                        <Button onClick={() => toggleBlock(u)} className={btnGhost}>{u.blocked ? "Unblock" : "Block"}</Button>
                        <Button onClick={() => remove(u)} className={btnDanger}>Delete</Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </Page>
  );
};

export default ManageUsers;
