import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { FiBell, FiMenu, FiX, FiChevronDown } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import ThemeToggle from "./ThemeToggle";

const NAV = {
  student: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/jobs", label: "Jobs" },
    { to: "/matches", label: "Matches" },
    { to: "/applications", label: "Applications" },
    { to: "/interviews", label: "Interviews" },
    {
      label: "AI Tools",
      children: [
        { to: "/resume-analyzer", label: "Resume Analyzer" },
        { to: "/career-suggestions", label: "Career Suggestions" },
        { to: "/interview-questions", label: "Interview Questions" },
        { to: "/interview", label: "Practice Interview" },
      ],
    },
    { to: "/profile", label: "Profile" },
  ],
  recruiter: [
    { to: "/recruiter/dashboard", label: "Dashboard" },
    { to: "/recruiter/jobs", label: "My Jobs" },
    { to: "/recruiter/jobs/new", label: "Post Job" },
    { to: "/recruiter/interviews", label: "Interviews" },
    { to: "/recruiter/company", label: "Company" },
  ],
  admin: [
    { to: "/admin/dashboard", label: "Dashboard" },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/recruiters", label: "Recruiters" },
    { to: "/admin/jobs", label: "Jobs" },
    { to: "/admin/analytics", label: "Analytics" },
  ],
};

const linkCls = ({ isActive }) =>
  `transition-colors text-sm whitespace-nowrap ${isActive ? "text-accent font-semibold" : "text-muted hover:text-fg"}`;

const Navbar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, signOut } = useAuth();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const items = NAV[user?.role] || [];

  useEffect(() => {
    setMenuOpen(false);
    setAiOpen(false);
    api.get("/notifications/unread-count").then((res) => setUnread(res.data.count)).catch(() => {});
  }, [pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/sign-in");
  };

  const renderItem = (item, mobile) =>
    item.children ? (
      <div key={item.label} className={mobile ? "flex flex-col gap-3" : "relative"}>
        <button
          onClick={() => setAiOpen((v) => !v)}
          className="flex items-center gap-1 text-sm text-muted hover:text-fg cursor-pointer"
        >
          {item.label} <FiChevronDown />
        </button>
        {aiOpen && (
          <div className={mobile ? "flex flex-col gap-3 pl-4" : "absolute right-0 top-8 z-40 w-52 bg-surface border border-line rounded-2xl p-4 flex flex-col gap-3 shadow-lg dark:shadow-none"}>
            {item.children.map((c) => (
              <NavLink key={c.to} to={c.to} end className={linkCls}>
                {c.label}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    ) : (
      <NavLink key={item.to} to={item.to} end className={linkCls}>
        {item.label}
      </NavLink>
    );

  return (
    <nav className="py-4 sm:py-6">
      <div className="flex justify-between items-center gap-4">
        <Link to="/" className="font-bold text-2xl sm:text-3xl xl:text-4xl text-fg shrink-0">
          RecruitAI
        </Link>

        <div className="flex items-center gap-4 2xl:gap-6 max-xl:hidden">
          {items.map((i) => renderItem(i, false))}
          <span className="text-xs uppercase tracking-wide text-accent border border-brand/40 rounded-full px-3 py-1">
            {user?.role}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <ThemeToggle />
          <Link to="/notifications" className="relative inline-flex items-center justify-center size-10 text-muted hover:text-fg" aria-label="Notifications">
            <FiBell size={22} />
            {unread > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </Link>
          <button
            onClick={handleSignOut}
            className="bg-red-600 text-white px-5 py-2 rounded-md hover:bg-red-700 transition-colors cursor-pointer max-sm:hidden"
          >
            Sign Out
          </button>
          <button className="xl:hidden inline-flex items-center justify-center size-10 text-fg cursor-pointer" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
            {menuOpen ? <FiX size={26} /> : <FiMenu size={26} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="xl:hidden mt-4 bg-surface border border-line rounded-2xl p-5 flex flex-col gap-4 shadow-lg dark:shadow-none max-h-[75vh] overflow-y-auto">
          {items.map((i) => renderItem(i, true))}
          <button onClick={handleSignOut} className="bg-red-600 text-white px-5 py-2 rounded-md cursor-pointer w-fit sm:hidden">
            Sign Out
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
