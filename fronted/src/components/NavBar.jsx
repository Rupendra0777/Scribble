import { Link } from "react-router";
import { LogInIcon, LogOutIcon, PlusIcon, UserPlusIcon } from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { useAuth } from "../lib/AuthContext";

const NavBar = () => {
  const { user, setUser, loading } = useAuth();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      toast.success("Signed out");
    } catch {
      toast.error("Could not sign out");
    }
  };

  return (
    <header className="bg-base-300 border-b border-base-content/10">
      <div className="mx-auto max-w-6xl p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-primary font-mono tracking-tight">
            Scribbly
          </h1>
          <div className="flex items-center gap-4">
            {!loading && !user && (
              <>
                <Link to="/login" className="btn btn-ghost">
                  <LogInIcon className="size-5" />
                  <span>Sign in</span>
                </Link>
                <Link to="/signup" className="btn btn-outline btn-primary">
                  <UserPlusIcon className="size-5" />
                  <span>Sign up</span>
                </Link>
              </>
            )}
            {!loading && user && (
              <>
                <span className="hidden text-sm sm:inline">{user.email}</span>
                <button onClick={handleLogout} className="btn btn-ghost">
                  <LogOutIcon className="size-5" />
                  <span>Sign out</span>
                </button>
              </>
            )}
            <Link to={"/create"} className="btn btn-primary">
              <PlusIcon className="size-5"></PlusIcon>
              <span>New Note</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavBar;
