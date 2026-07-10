import { useState } from "react";
import { supabase } from "../lib/supabase";
import { BookMarked, Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function SignupPage({ onToggleForm }: { onToggleForm: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { data: allowed, error: checkError } = await supabase
      .from("allowed_emails")
      .select("email")
      .eq("email", email)
      .maybeSingle();

    if (checkError) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
      return;
    }

    if (!allowed) {
      setError("This email is not approved. Ask your teacher to add you to the allowed list.");
      setLoading(false);
      return;
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      setError(signUpError.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <BookMarked size={28} strokeWidth={2} className="text-[#2C3E50]" />
          <h1 className="text-2xl font-semibold text-[#1D1D1F] tracking-tight">PhraseCraft</h1>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E8ED] p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[#1D1D1F] mb-1">Create account</h2>
          <p className="text-sm text-[#86868B] mb-6">
            Your teacher needs to approve your email first.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[#86868B] mb-1.5 block">Email</label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86868B]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@school.edu"
                  required
                  className="w-full bg-[#F5F5F7] border border-[#E8E8ED] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#2C3E50] focus:ring-1 focus:ring-[#2C3E50] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#86868B] mb-1.5 block">Password</label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86868B]"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                  minLength={6}
                  className="w-full bg-[#F5F5F7] border border-[#E8E8ED] rounded-xl pl-10 pr-10 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#2C3E50] focus:ring-1 focus:ring-[#2C3E50] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F] transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#86868B] mb-1.5 block">
                Confirm password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                required
                className="w-full bg-[#F5F5F7] border border-[#E8E8ED] rounded-xl px-4 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#2C3E50] focus:ring-1 focus:ring-[#2C3E50] transition-all"
              />
            </div>

            {error && (
              <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2C3E50] text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-[#1a252f] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-xs text-[#86868B] text-center mt-5">
            Already have an account?{" "}
            <button onClick={onToggleForm} className="text-[#2C3E50] font-semibold hover:underline">
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
