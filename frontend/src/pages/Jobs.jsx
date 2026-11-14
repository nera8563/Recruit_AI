import { useEffect, useState } from "react";
import api from "../api/axios";
import JobCard from "../components/JobCard";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [location, setLocation] = useState("All");

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const res = await api.get("/jobs");
        setJobs(res.data.jobs || []);
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const types = ["All", ...new Set(jobs.map((j) => j.type))];
  const locations = ["All", ...new Set(jobs.map((j) => j.location))];

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase()) ||
      job.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchesType = type === "All" || job.type === type;
    const matchesLocation = location === "All" || job.location === location;
    return matchesSearch && matchesType && matchesLocation;
  });

  return (
    <div className="my-6 sm:my-10">
      <h1 className="text-2xl sm:text-3xl font-semibold text-fg mb-2">Find Your Next Job</h1>
      <p className="text-muted mb-8">
        Search and filter through {jobs.length} open positions from top companies.
      </p>

      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4 mb-8 sm:mb-10 bg-surface p-3 sm:p-4 rounded-2xl border border-line shadow-sm dark:shadow-none">
        <input
          type="text"
          placeholder="Search by title, company, or skill..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-0 sm:min-w-[220px] bg-surface-2 text-fg px-4 py-2.5 rounded-full border border-line-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-sm"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="bg-surface-2 text-fg px-4 py-2.5 rounded-full border border-line-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-sm cursor-pointer"
        >
          {types.map((t) => (
            <option key={t} value={t}>
              {t === "All" ? "All Job Types" : t}
            </option>
          ))}
        </select>

        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="bg-surface-2 text-fg px-4 py-2.5 rounded-full border border-line-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-sm cursor-pointer"
        >
          {locations.map((l) => (
            <option key={l} value={l}>
              {l === "All" ? "All Locations" : l}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-24">
          <div className="spinner"></div>
        </div>
      ) : filteredJobs.length === 0 ? (
        <p className="text-muted">No jobs match your search. Try different filters.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredJobs.map((job) => (
            <JobCard {...job} key={job.id} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Jobs;