import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { ArrowLeftIcon, KeyRoundIcon } from "lucide-react";
import api from "../lib/axios";
import { useAuth } from "../lib/AuthContext";

const AuthPage = ({ mode }) => {
  const isSignup = mode === "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const endpoint = isSignup ? "/auth/register" : "/auth/login";
      const response = await api.post(endpoint, { email, password });
      setUser(response.data.user);
      toast.success(isSignup ? "Account created" : "Signed in");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not sign in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-base-200 px-4 py-10">
      <div className="mx-auto max-w-md">
        <Link to="/" className="btn btn-ghost mb-6">
          <ArrowLeftIcon className="size-5" />
          Back to notes
        </Link>

        <section className="card bg-base-100">
          <div className="card-body">
            <div className="mb-2 flex items-center gap-3">
              <span className="rounded-md bg-primary/10 p-2 text-primary">
                <KeyRoundIcon className="size-5" />
              </span>
              <h1 className="card-title text-2xl">
                {isSignup ? "Create your account" : "Welcome back"}
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="form-control">
                <span className="label-text mb-2">Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  className="input input-bordered w-full"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>

              <label className="form-control">
                <span className="label-text mb-2">Password</span>
                <input
                  type="password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  required
                  minLength={8}
                  className="input input-bordered w-full"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                {isSignup && (
                  <span className="label-text-alt mt-2">
                    Use at least 8 characters.
                  </span>
                )}
              </label>

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={submitting}
              >
                {submitting
                  ? "Please wait..."
                  : isSignup
                    ? "Create account"
                    : "Sign in"}
              </button>
            </form>

            <p className="mt-2 text-center text-sm text-base-content/70">
              {isSignup ? "Already have an account?" : "New to Scribbly?"}{" "}
              <Link
                to={isSignup ? "/login" : "/signup"}
                className="link link-primary"
              >
                {isSignup ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default AuthPage;