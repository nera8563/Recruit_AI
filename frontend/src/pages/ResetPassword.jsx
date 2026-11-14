import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import api from "../api/axios";
import InputBox from "../components/InputBox";
import { AuthCard } from "../components/ui";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token");
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters long");
    if (form.password !== form.confirm) return toast.error("Passwords do not match");
    setLoading(true);
    try {
      await api.post("/auth/reset", { token, password: form.password });
      toast.success("Password updated. Please sign in.");
      navigate("/sign-in");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not reset the password.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthCard title="Reset password" subtitle="This reset link is missing or invalid.">
        <p className="text-center text-sm text-muted">
          <Link to="/forgot-password" className="text-fg font-semibold">Request a new link</Link>
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset password" subtitle="Choose a new password for your account.">
      <form onSubmit={handleSubmit} className="space-y-6">
        <InputBox label="New password" name="password" type="password" value={form.password} onChange={handleChange} required />
        <InputBox label="Confirm password" name="confirm" type="password" value={form.confirm} onChange={handleChange} required />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand hover:bg-brand/80 text-on-brand py-3 rounded-full font-semibold cursor-pointer disabled:opacity-60"
        >
          {loading ? "Updating..." : "Update password"}
        </button>
      </form>
    </AuthCard>
  );
};

export default ResetPassword;
