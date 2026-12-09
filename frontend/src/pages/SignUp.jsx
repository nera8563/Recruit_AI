import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { toast } from "sonner";
import ThemeToggle from "../components/ThemeToggle";
import InputBox from "../components/InputBox";
import { useAuth } from "../context/AuthContext";

export default function SignUp() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
    company: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const togglePassword = () => setShowPassword((prev) => !prev);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onClick = async () => {
    try {
      setIsLoading(true);
      const result = await signUp(form.name, form.email, form.password, form.role, form.company);

      if (!result?.success) {
        toast.error(result?.message || "Failed to create account");
        return;
      }

      toast.success("Account created successfully. Please sign in.");
      navigate("/sign-in");
    } catch (err) {
      toast.error(err?.response?.data?.message || "An error occurred during sign up.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;

    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    onClick();
  };

  return (
    <div className="relative min-h-screen bg-canvas text-fg flex items-center justify-center px-4 sm:px-6 py-16 font-inter">
      <ThemeToggle className="absolute top-4 right-4" />
      <div className="w-full max-w-lg bg-surface rounded-3xl shadow-xl p-6 sm:p-10 border border-line">
        <h1 className="text-3xl sm:text-4xl font-bold mb-3 text-center text-fg tracking-tight">
          RecruitAI
        </h1>
        <p className="text-base text-center text-muted mb-8 leading-relaxed">
          Practice real-world interviews. Improve your confidence and skills.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col space-y-2">
            <span className="text-sm font-medium text-muted">I am a</span>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["student", "Student"],
                ["recruiter", "Recruiter"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, role: value })}
                  className={`py-2.5 rounded-full text-sm font-semibold border cursor-pointer transition-colors ${
                    form.role === value
                      ? "bg-brand text-on-brand border-brand"
                      : "bg-surface-2 text-muted border-line-2 hover:bg-surface-3"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <InputBox
            label="Name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            required
          />
          {form.role === "recruiter" && (
            <InputBox
              label="Company name"
              name="company"
              type="text"
              value={form.company}
              onChange={handleChange}
              required
            />
          )}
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
              className="absolute right-3 top-[42px] text-muted hover:text-fg"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <FiEyeOff size={22} /> : <FiEye size={22} />}
            </button>
          </div>

          <InputBox
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex items-center justify-center cursor-pointer ${
              isLoading ? "bg-brand/50 cursor-not-allowed" : "bg-brand hover:bg-brand/80"
            } text-on-brand transition-colors py-3 rounded-full text-base font-semibold focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2`}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-t-transparent border-blue-600 rounded-full animate-spin" />
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="text-center mt-8 text-sm text-muted">
          Already have an account?{" "}
          <Link to="/sign-in" className="text-fg font-semibold">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
