
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Bug, Eye, EyeOff, Lock, Mail, ArrowRight } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    const result = await login(email, password);

    if (!result.success) {
      setError(result.message);
      return;
    }

    if (result.user.role === "admin") {
      navigate("/admin/dashboard");
    } else if (result.user.role === "developer") {
      navigate("/developer/dashboard");
    } else {
      setError("Invalid user role.");
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-5">
      <div className="w-full max-w-md">

        <div className="text-center mb-9">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-orange-500/10 border border-orange-500/20 mb-4">
            <Bug size={29} className="text-orange-500" />
          </div>

          <h1 className="text-3xl font-bold text-white">
            Bug<span className="text-orange-500">Flow</span>
          </h1>

          <p className="text-zinc-500 mt-2 text-sm">
            Issue Tracking & Management System
          </p>
        </div>

        <div className="bg-[#111113] border border-zinc-800 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-2xl font-semibold text-white">
            Welcome back
          </h2>

          <p className="text-zinc-500 text-sm mt-2 mb-7">
            Sign in to continue to your workspace.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="text-sm text-zinc-300 block mb-2">
                Email address
              </label>

              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-zinc-500" size={18} />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-[#09090b] border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white text-sm outline-none focus:border-orange-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-zinc-300 block mb-2">
                Password
              </label>

              <div className="relative">
                <Lock className="absolute left-3 top-3.5 text-zinc-500" size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[#09090b] border border-zinc-800 rounded-xl py-3 pl-10 pr-12 text-white text-sm outline-none focus:border-orange-500 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-zinc-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold rounded-xl py-3 flex items-center justify-center gap-2 transition"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>
        </div>

        <p className="text-center text-xs text-zinc-600 mt-7">
          © 2026 BugFlow. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default Login;
