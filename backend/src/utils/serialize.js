// What the PUBLIC (students / anonymous visitors) may see of a job: never the owner's id or email.
export const publicJob = (job) => {
  const o = typeof job?.toJSON === "function" ? job.toJSON() : { ...job };
  delete o.owner;
  delete o.ownerEmail;
  delete o.adminClosed;
  return o;
};

// A resume is described, never linked: files are only served through the authenticated download routes.
export const resumeInfo = (resume) => (resume?.url ? { name: resume.name, size: resume.size } : null);
