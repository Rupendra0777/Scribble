import { Link } from "react-router";
import { LogInIcon, LogOutIcon, PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../lib/axios";
import toast from "react-hot-toast";

const NavBar = () => {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    api
      .get("/auth/admin/me")
      .then(() => setIsAdmin(true))
      .catch(() => setIsAdmin(false));
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/auth/admin/logout");
      setIsAdmin(false);
      toast.success("Admin signed out");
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
            {isAdmin ? (
              <button onClick={handleLogout} className="btn btn-ghost">
                <LogOutIcon className="size-5" />
                <span>Admin logout</span>
              </button>
            ) : (
              <Link to="/admin/login" className="btn btn-ghost">
                <LogInIcon className="size-5" />
                <span>Admin</span>
              </Link>
            )}
            <Link to="/create" className="btn btn-primary">
              <PlusIcon className="size-5" />
              <span>New Note</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavBar;
