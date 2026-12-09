import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { toast } from "sonner";
import ThemeToggle from "../components/ThemeToggle";
import InputBox from "../components/InputBox";
import { useAuth } from "../context/AuthContext";

const ROLES = [
  { key: "student", label: "Student" },
  { key: "admin", label: "Admin" },
  { key: "recruiter", label: "Recruiter" },
];

export default function SignIn() {
  const [role, setRole] = useState("student");
  const [form, setForm] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const togglePassword = () => setShowPassword((prev) => !prev);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const clickSignIn = async () => {
    try {
      setIsLoading(true);
      await signIn(form.email, form.password, role);
      toast.success("Signed in successfully.");
      navigate("/");
    } catch (error) {
      const errorMsg =
        error?.response?.data?.message || "Sign in failed. Please check your credentials.";
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;
    clickSignIn();
  };

  const roleLabel = ROLES.find((r) => r.key === role).label;

  return (
    <div className="relative min-h-screen bg-canvas text-fg flex items-center justify-center px-4 sm:px-6 py-16 font-inter">
      <ThemeToggle className="absolute top-4 right-4" />
      <div className="w-full max-w-lg bg-surface rounded-3xl shadow-xl p-6 sm:p-10 border border-line">
        <div
          role="tablist"
          aria-label="Sign in as"
          className="grid grid-cols-3 gap-1 p-1 mb-8 rounded-full bg-canvas border border-line"
        >
          {ROLES.map((r) => (
            <button
              key={r.key}
              type="button"
              role="tab"
              aria-selected={role === r.key}
              onClick={() => setRole(r.key)}
              className={`py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand ${
                role === r.key ? "bg-brand text-on-brand" : "text-muted hover:text-fg"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold mb-3 text-center text-fg tracking-tight">
          RecruitAI
        </h1>
        <p className="text-base text-center text-muted mb-8 leading-relaxed">
          Practice real-world interviews. Improve your confidence and skills.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <InputBox
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <div className="relative">
            <InputBox
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              onClick={togglePassword}
              className="absolute right-3 top-[42px] text-muted cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <FiEyeOff size={22} /> : <FiEye size={22} />}
            </button>
          </div>

          <div className="text-right -mt-3">
            <Link to="/forgot-password" className="text-sm text-muted hover:text-fg">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex items-center justify-center ${
              isLoading ? "bg-brand/50 cursor-not-allowed" : "bg-brand hover:bg-brand/80"
            } text-on-brand transition-colors py-3 rounded-full text-base font-semibold focus:outline-none focus:ring-2 focus:ring-brand cursor-pointer focus:ring-offset-2`}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-t-transparent border-blue-600 rounded-full animate-spin" />
            ) : (
              `Sign In as ${roleLabel}`
            )}
          </button>
        </form>

        {role !== "admin" && (
          <p className="text-center mt-8 text-sm text-muted">
            Don't have an account?{" "}
            <Link to="/sign-up" className="text-fg font-semibold">
              Create Now
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}