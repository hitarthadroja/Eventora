import { Link } from "react-router-dom";
import { LogOut, Shield, UserCheck } from "lucide-react";
import { useAuth } from "../features/auth/AuthContext";
import { BrandLogo } from "./BrandLogo";

export function Navbar() {
  const {
    isAuthenticated,
    profile,
    hasRole,
    hasAnyRole,
    logout
  } = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

        <Link to="/" className="focus:outline-none">
          <BrandLogo />
        </Link>

        <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">

          <Link
            to="/events"
            className="transition-colors hover:text-indigo-600"
          >
            Discover Events
          </Link>

          {hasAnyRole([
            "ORGANIZER",
            "ORGANIZER_EMPLOYEE"
          ]) && (
            <Link
              to="/organizer"
              className="flex items-center gap-1.5 transition-colors hover:text-indigo-600"
            >
              <UserCheck className="h-4 w-4" />
              Organizer Portal
            </Link>
          )}

          {hasRole("ADMIN") && (
            <Link
              to="/admin"
              className="flex items-center gap-1.5 transition-colors hover:text-indigo-600"
            >
              <Shield className="h-4 w-4" />
              Admin Portal
            </Link>
          )}

          {isAuthenticated && profile ? (
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">

              <div className="text-right leading-tight">
                <div className="text-xs font-semibold text-slate-900">
                  {profile.fullName}
                </div>

                <div className="text-[11px] text-slate-500">
                  {profile.roles.join(", ")}
                </div>
              </div>

              <button
                type="button"
                onClick={() => logout()}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-md bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Organizer / Admin Login
            </Link>
          )}

        </nav>
      </div>
    </header>
  );
}