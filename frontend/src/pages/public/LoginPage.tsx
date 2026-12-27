import {
  AlertCircle,
  Lock,
  Sparkles,
  ArrowRight,
  ShieldCheck
} from "lucide-react";

import { useEffect } from "react";

import {
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";

import { Navbar } from "../../components/Navbar";
import { EventArtwork } from "../../components/EventArt";
import { useAuth } from "../../features/auth/AuthContext";

export function LoginPage() {
  const {
    isAuthenticated,
    roles,
    login,
    sessionExpired,
    error,
    clearSessionExpired
  } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const fromPath =
    (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    if (isAuthenticated) {
      if (roles.includes("ADMIN")) {
        navigate("/admin", { replace: true });
      } else if (
        roles.includes("ORGANIZER") ||
        roles.includes("ORGANIZER_EMPLOYEE")
      ) {
        navigate("/organizer", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    }
  }, [isAuthenticated, roles, navigate]);

  const handleSignIn = async () => {
    clearSessionExpired();
    await login(fromPath || "/organizer");
  };

  return (
    <div className="event-shell min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <section className="event-login">

          <div className="space-y-4 p-6 sm:p-10">
            <div className="event-eyebrow">
              <Sparkles size={16} />
              Your event journey starts here
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome to Eventora
            </h1>

            <p className="text-sm leading-6 text-slate-600">
              Sign in to manage your events, review
              submissions and bring people together.
            </p>

            {(sessionExpired || error) && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
              >
                <AlertCircle
                  size={18}
                  className="shrink-0"
                />

                {error ||
                  "Your session has expired. Please sign in again."}
              </div>
            )}

            <button
              type="button"
              onClick={handleSignIn}
              className="event-primary w-full"
            >
              <Lock size={16} />
              Sign In to Eventora
              <ArrowRight size={16} />
            </button>

            <div className="flex items-start gap-2 text-sm text-slate-600">
              <ShieldCheck
                size={18}
                className="shrink-0 text-indigo-600"
              />

              Secure access for organizers
              and administrators.
            </div>

            <Link
              to="/events"
              className="text-sm font-semibold text-indigo-600 hover:underline"
            >
              Explore events without signing in →
            </Link>
          </div>

          <div className="event-login-art">
            <EventArtwork />

            <div className="p-5">
              <p className="text-lg font-bold text-white">
                Made for every event.
              </p>

              <p className="mt-1 text-sm text-indigo-100">
                Discover. Explore. Experience.
              </p>

              <p className="mt-4 text-xs font-semibold tracking-widest text-indigo-200">
                H × P · Hitarth &amp; Pransh
              </p>
            </div>
          </div>

        </section>
      </main>
    </div>
  );
}