import { useNavigate } from "react-router-dom";
import { Button } from "./Button";

const JobCard = (job) => {
  const navigate = useNavigate();

  return (
    <div className="bg-gradient-to-b from-rim-from to-rim-to/20 p-0.5 rounded-2xl w-full">
      <div className="bg-gradient-to-b from-card-from to-card-to rounded-2xl h-full flex flex-col p-5 gap-4">
        <div className="flex items-center gap-3">
          <img
            src={job.logo}
            alt={job.company}
            className="w-12 h-12 rounded-lg object-cover bg-fg/5 p-1"
          />
          <div>
            <h3 className="text-lg font-semibold text-fg leading-tight break-words">{job.title}</h3>
            <p className="text-sm text-muted">{job.company}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-surface-2 text-muted">{job.location}</span>
          <span className="px-3 py-1 rounded-full bg-surface-2 text-muted">{job.type}</span>
          <span className="px-3 py-1 rounded-full bg-surface-2 text-accent">{job.salary}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {job.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="text-xs px-2 py-1 rounded-md bg-brand/10 text-accent border border-brand/20"
            >
              {skill}
            </span>
          ))}
        </div>

        <p className="text-sm text-muted line-clamp-2">{job.description}</p>

        <div className="flex items-center justify-between gap-3 flex-wrap mt-auto pt-2">
          <p className="text-xs text-muted">Posted {job.postedDate}</p>
          <Button
            className="!bg-brand !text-on-brand hover:!bg-brand/80 !rounded-full !font-bold px-6 cursor-pointer min-h-9"
            onClick={() => navigate(`/jobs/${job.id}`)}
          >
            View & Apply
          </Button>
        </div>
      </div>
    </div>
  );
};

export default JobCard;