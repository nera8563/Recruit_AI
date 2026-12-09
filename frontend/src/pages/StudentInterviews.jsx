import { useEffect, useState } from "react";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import { Card, Empty, Page, Spinner } from "../components/ui";

const StudentInterviews = () => {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get("/interviews").then((res) => setItems(res.data.interviews)).catch(() => setItems([]));
  }, []);

  if (!items) return <Spinner />;

  return (
    <Page title="My Interviews" subtitle="Interviews scheduled by recruiters for your applications.">
      {items.length === 0 ? (
        <Empty text="No interviews scheduled yet. Keep applying, recruiters will schedule them here." />
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((i) => (
            <Card key={i.id} className="flex justify-between items-start gap-4 flex-wrap">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-fg">{i.jobTitle}</h2>
                <p className="text-sm text-muted">{i.company}, with {i.recruiterName}</p>
                <p className="text-sm text-fg mt-3">{i.date} at {i.time}, {i.mode}</p>
                <p className="text-sm text-muted mt-1 break-all">
                  {/^https?:/.test(i.link) ? (
                    <a href={i.link} target="_blank" rel="noreferrer" className="text-accent hover:underline">{i.link}</a>
                  ) : (
                    i.link
                  )}
                </p>
                {i.notes && <p className="text-sm text-muted mt-2">Note: {i.notes}</p>}
              </div>
              <div className="self-start shrink-0">
                <StatusBadge status={i.status} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
};

export default StudentInterviews;