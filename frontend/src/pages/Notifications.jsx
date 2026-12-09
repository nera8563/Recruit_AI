import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import { Card, Empty, Page, Spinner, btnGhost, timeAgo } from "../components/ui";

const dot = { success: "bg-green-400", warning: "bg-yellow-400", info: "bg-blue-400" };

const Notifications = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [prefs, setPrefs] = useState({ email: true });

  const load = async () => {
    const res = await api.get("/notifications");
    setItems(res.data.notifications);
    setPrefs(res.data.prefs);
  };

  useEffect(() => {
    load().catch(() => setItems([]));
  }, []);

  const markRead = async (n) => {
    if (n.read) return;
    await api.post(`/notifications/${n.id}/read`);
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
  };

  // Tapping a notification marks it read and opens the page it is about.
  const open = async (n) => {
    try {
      await markRead(n);
    } catch {
      /* opening the page matters more than the read flag */
    }
    if (typeof n.link === "string" && n.link.startsWith("/") && !n.link.startsWith("//")) navigate(n.link);
  };

  const markAll = async () => {
    await api.post("/notifications/read-all");
    setItems((prev) => prev.map((x) => ({ ...x, read: true })));
  };

  const remove = async (id) => {
    await api.delete(`/notifications/${id}`);
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const toggleEmail = async () => {
    const res = await api.post("/notifications/prefs", { email: !prefs.email });
    setPrefs(res.data.prefs);
    toast.success(res.data.prefs.email ? "Email notifications on." : "Email notifications off.");
  };

  if (!items) return <Spinner />;
  const unread = items.filter((n) => !n.read).length;

  return (
    <Page
      title="Notifications"
      subtitle={`${unread} unread`}
      action={unread > 0 && <Button onClick={markAll} className={btnGhost}>Mark all as read</Button>}
    >
      <Card className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-fg font-medium">Email notifications</p>
          <p className="text-sm text-muted">Also receive these updates by email.</p>
        </div>
        <button
          onClick={toggleEmail}
          role="switch"
          aria-checked={prefs.email}
          className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${prefs.email ? "bg-brand" : "bg-line-2"}`}
        >
          <span className={`block w-5 h-5 rounded-full bg-on-brand transition-transform ${prefs.email ? "translate-x-5" : ""}`} />
        </button>
      </Card>

      {items.length === 0 ? (
        <Empty text="You're all caught up. New updates will show up here." />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((n) => (
            <Card key={n.id} className={`!p-4 flex items-start gap-4 cursor-pointer ${n.read ? "opacity-60" : ""}`}>
              <span
                onClick={() => open(n)}
                role="link"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && open(n)}
                className="flex items-start gap-4 flex-1"
              >
                <span className={`mt-2 size-2.5 rounded-full shrink-0 ${n.read ? "bg-line-2" : dot[n.type] || dot.info}`} />
                <span>
                  <span className="block text-fg font-medium">{n.title}</span>
                  <span className="block text-sm text-muted">{n.message}</span>
                  <span className="block text-xs text-muted mt-1">{timeAgo(n.createdAt)}</span>
                </span>
              </span>
              <button onClick={() => remove(n.id)} className="text-muted hover:text-red-400 text-sm cursor-pointer">Delete</button>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
};

export default Notifications;