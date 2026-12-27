import {
  CalendarDays,
  ShieldCheck,
  Ticket,
  Sparkles,
  ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import { EventArtwork } from "../../components/EventArt";

export function HomePage() {
  return (
    <div className="event-shell min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">

        {/* Hero Section */}
        <section className="event-hero">
          <div className="space-y-4 p-6 sm:p-10">

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600">
              <Sparkles size={16} />
              Discover • Explore • Experience
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Your next great event starts here.
            </h1>

            <p className="max-w-xl text-sm leading-7 text-slate-600">
              Explore workshops, conferences, festivals
              and more. Discover experiences from verified
              organizers and find your next event.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link to="/events" className="event-primary">
                Discover Events
                <ArrowRight size={16} />
              </Link>

              <Link to="/login" className="event-secondary">
                Organizer &amp; Admin Portal
              </Link>
            </div>
          </div>

          <EventArtwork />
        </section>

        {/* Features Section */}
        <section>
          <div className="event-eyebrow">
            The Eventora experience
          </div>

          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Everything in one place
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: CalendarDays,
                title: "Discover Events",
                text: "Browse published events without signing in."
              },
              {
                icon: ShieldCheck,
                title: "Verified Organizers",
                text: "Organizers and their teams manage events securely."
              },
              {
                icon: Ticket,
                title: "Event Management",
                text: "Manage event submissions and review approvals in one portal."
              }
            ].map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="event-panel p-5"
              >
                <div className="event-icon">
                  <Icon size={21} />
                </div>

                <h3 className="mt-3 font-bold text-slate-900">
                  {title}
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {text}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}