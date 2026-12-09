import { useEffect, useState } from "react";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import { Button } from "../components/Button";
import { Card, Empty, Modal, Page, Spinner, btnPrimary } from "../components/ui";


export const toWebUrl = (raw) => {
  const v = String(raw || "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return "";
  return /^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(v) ? `https://${v}` : "";
};

const Row = ({ label, children }) =>
  children ? (
    <div className="flex flex-col sm:flex-row sm:gap-4 py-2 border-b border-line last:border-0">
      <span className="sm:w-32 shrink-0 text-xs uppercase tracking-wide text-muted">{label}</span>
      <span className="text-sm text-fg break-words min-w-0">{children}</span>
    </div>
  ) : null;

const Section = ({ title, children }) => (
  <div className="mb-5">
    <h3 className="text-sm font-semibold text-accent mb-1">{title}</h3>
    <div>{children}</div>
  </div>
);

const ExternalLink = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline break-all">
    {children}
  </a>
);

const InterviewDetails = ({ interview: i, onClose }) => {
  const meetUrl = toWebUrl(i.link);
  const c = i.companyInfo || {};
  const r = i.recruiterInfo || {};
  const j = i.jobInfo || {};
  const siteUrl = toWebUrl(c.website);

  return (
    <Modal open onClose={onClose} title={i.jobTitle || "Interview details"}>
      <div className="mb-4"><StatusBadge status={i.expired ? "Expired" : i.status} /></div>

      <Section title="Interview">
        <Row label="Date">{i.date}</Row>
        <Row label="Time">{i.time}</Row>
        <Row label="Mode">{i.mode}</Row>
        <Row label={i.mode === "Online" ? "Meeting link" : "Location"}>
          {meetUrl ? <ExternalLink href={meetUrl}>{i.link}</ExternalLink> : i.link}
        </Row>
        <Row label="Notes">{i.notes}</Row>
      </Section>

      {meetUrl && i.status === "Scheduled" && !i.expired && (
        <a href={meetUrl} target="_blank" rel="noopener noreferrer" className="block mb-5">
          <Button type="button" className={`${btnPrimary} w-full`}>Join meeting</Button>
        </a>
      )}

      <Section title="Company">
        <Row label="Name">{c.name || i.company}</Row>
        <Row label="Industry">{c.industry}</Row>
        <Row label="Size">{c.size}</Row>
        <Row label="Location">{c.location}</Row>
        <Row label="Website">{siteUrl ? <ExternalLink href={siteUrl}>{c.website}</ExternalLink> : c.website}</Row>
        <Row label="About">{c.about}</Row>
      </Section>

      <Section title="Recruiter">
        <Row label="Name">{r.name || i.recruiterName}</Row>
        <Row label="Email">
          {(r.email || i.recruiterEmail) && <a href={`mailto:${r.email || i.recruiterEmail}`} className="text-accent hover:underline">{r.email || i.recruiterEmail}</a>}
        </Row>
        <Row label="Phone">{r.phone && <a href={`tel:${r.phone}`} className="text-accent hover:underline">{r.phone}</a>}</Row>
      </Section>

      <Section title="Job">
        <Row label="Title">{j.title || i.jobTitle}</Row>
        <Row label="Type">{j.type}</Row>
        <Row label="Location">{j.location}</Row>
        <Row label="Salary">{j.salary}</Row>
      </Section>
    </Modal>
  );
};

const StudentInterviews = () => {
  const [items, setItems] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get("/interviews").then((res) => setItems(res.data.interviews)).catch(() => setItems([]));
  }, []);

  if (!items) return <Spinner />;

  return (
    <Page title="My Interviews" subtitle="Interviews scheduled by recruiters for your applications. Click one to see the full details.">
      {items.length === 0 ? (
        <Empty text="No interviews scheduled yet. Keep applying, recruiters will schedule them here." />
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((i) => {
            const url = toWebUrl(i.link);
            return (
              <div
                key={i.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelected(i)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSelected(i))}
                className="cursor-pointer"
              >
                <Card className="flex justify-between items-start gap-4 flex-wrap hover:border-accent transition-colors">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-fg">{i.jobTitle}</h2>
                    <p className="text-sm text-muted">{i.company}, with {i.recruiterName}</p>
                    <p className="text-sm text-fg mt-3">{i.date} at {i.time}, {i.mode}</p>
                    <p className="text-sm text-muted mt-1 break-all">
                      {url ? (
                        <a href={url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-accent hover:underline">{i.link}</a>
                      ) : (
                        i.link
                      )}
                    </p>
                    {i.notes && <p className="text-sm text-muted mt-2">Note: {i.notes}</p>}
                    <p className="text-xs text-accent mt-3">Click for full details</p>
                  </div>
                  <div className="self-start shrink-0">
                    <StatusBadge status={i.expired ? "Expired" : i.status} />
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      )}
      {selected && <InterviewDetails interview={selected} onClose={() => setSelected(null)} />}
    </Page>
  );
};

export default StudentInterviews;