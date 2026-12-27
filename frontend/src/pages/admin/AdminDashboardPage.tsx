import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import {
  CheckCircle2,
  Clock,
  Eye,
  FileWarning,
  Globe,
  XCircle,
  ShieldCheck,
  Filter,
  Inbox
} from "lucide-react";

import { Navbar } from "../../components/Navbar";

import {
  StatusBadge,
  statusToTone
} from "../../components/StatusBadge";

import { useAuth } from "../../features/auth/AuthContext";

import {
  getAdminReviewQueue
} from "../../services/adminReviewService";

import type { EventStatus } from "../../types/event";


const STATUS_TABS: {
  label: string;
  value?: EventStatus;
}[] = [
  {
    label: "All Submissions",
    value: undefined
  },
  {
    label: "Pending Review",
    value: "PENDING_REVIEW"
  },
  {
    label: "Changes Requested",
    value: "CHANGES_REQUESTED"
  },
  {
    label: "Approved",
    value: "APPROVED"
  },
  {
    label: "Published",
    value: "PUBLISHED"
  },
  {
    label: "Rejected",
    value: "REJECTED"
  }
];


export function AdminDashboardPage() {

  const { profile } = useAuth();

  const [statusFilter, setStatusFilter] =
    useState<EventStatus | undefined>(undefined);

  const queueQuery = useQuery({
    queryKey: [
      "admin-event-reviews",
      statusFilter ?? "ALL"
    ],

    queryFn: () =>
      getAdminReviewQueue(statusFilter)
  });

  const data = queueQuery.data;

  const statistics = [
    {
      label: "Pending Review",
      count: data?.pendingReviewCount ?? 0,
      icon: Clock,
      color: "bg-amber-100 text-amber-700"
    },
    {
      label: "Changes Requested",
      count: data?.changesRequestedCount ?? 0,
      icon: FileWarning,
      color: "bg-orange-100 text-orange-700"
    },
    {
      label: "Approved",
      count: data?.approvedCount ?? 0,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-700"
    },
    {
      label: "Published",
      count: data?.publishedCount ?? 0,
      icon: Globe,
      color: "bg-indigo-100 text-indigo-700"
    },
    {
      label: "Rejected",
      count: data?.rejectedCount ?? 0,
      icon: XCircle,
      color: "bg-red-100 text-red-700"
    }
  ];


  return (
    <div className="min-h-screen bg-[#f5f6f9] text-slate-900">

      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">

        {/* Dashboard Header */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600">

            <ShieldCheck className="h-4 w-4" />

            Admin Workspace

          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">

            Event Verification &amp; Review

          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">

            Review event submissions, verify organizer
            information, inspect legal documents and manage
            event approvals from a single dashboard.

          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">

            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">

              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              {profile?.fullName}

            </div>

            <span className="text-xs text-slate-500">

              {profile?.email}

            </span>

          </div>

        </section>


        {/* Statistics Cards */}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">

          {statistics.map(
            ({ label, count, icon: Icon, color }) => (

              <article
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >

                <div className="flex items-center justify-between gap-2">

                  <span className="text-xs font-semibold text-slate-600">

                    {label}

                  </span>

                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}
                  >

                    <Icon className="h-5 w-5" />

                  </div>

                </div>

                <div className="mt-3 text-3xl font-bold text-slate-900">

                  {queueQuery.isLoading ? "—" : count}

                </div>

              </article>

            )
          )}

        </section>


        {/* Status Filter */}

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center gap-2">

            <Filter className="h-4 w-4 text-indigo-600" />

            <h2 className="text-base font-bold text-slate-900">

              Filter Submissions

            </h2>

          </div>

          <p className="mt-1 text-sm text-slate-500">

            Select a status to filter event submissions.

          </p>

          <div className="mt-4 flex flex-wrap gap-2">

            {STATUS_TABS.map((tab) => {

              const active =
                statusFilter === tab.value;

              return (

                <button
                  key={tab.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setStatusFilter(tab.value)
                  }
                  className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  }`}
                >

                  {tab.label}

                </button>

              );
            })}

          </div>

        </section>


        {/* Review Queue Heading */}

        <section>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

            <div>

              <h2 className="text-xl font-bold text-slate-900">

                Event Review Queue

              </h2>

              <p className="mt-1 text-sm text-slate-500">

                Inspect submitted events and take
                appropriate review actions.

              </p>

            </div>

            {!queueQuery.isLoading &&
              !queueQuery.isError && (

              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">

                {data?.events.length ?? 0} submissions

              </span>

            )}

          </div>


          {/* Loading State */}

          {queueQuery.isLoading ? (

            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">

              Loading event review queue...

            </div>

          ) : queueQuery.isError ? (


            /* Error State */

            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">

              Unable to load event review queue.

              <button
                type="button"
                onClick={() => queueQuery.refetch()}
                className="ml-2 font-semibold underline"
              >

                Try Again

              </button>

            </div>

          ) : (data?.events.length ?? 0) === 0 ? (


            /* Empty State */

            <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-10 text-center">

              <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">

                <Inbox className="h-7 w-7" />

              </div>

              <h3 className="mt-4 font-semibold text-slate-900">

                No Submissions Found

              </h3>

              <p className="mt-1 text-sm text-slate-500">

                No event submissions match
                the selected filter.

              </p>

            </div>

          ) : (


            /* Review Queue Table */

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">

              <table className="min-w-full divide-y divide-slate-200 text-sm">

                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">

                  <tr>

                    <th className="px-5 py-4">
                      Event
                    </th>

                    <th className="px-5 py-4">
                      Organizer
                    </th>

                    <th className="px-5 py-4">
                      Category / Type
                    </th>

                    <th className="px-5 py-4">
                      Submitted
                    </th>

                    <th className="px-5 py-4">
                      Status
                    </th>

                    <th className="px-5 py-4 text-right">
                      Review
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {data?.events.map((item) => (

                    <tr
                      key={item.eventId}
                      className="transition-colors hover:bg-indigo-50/40"
                    >

                      <td className="px-5 py-4">

                        <div className="font-semibold text-slate-900">

                          {item.title}

                        </div>

                        <div className="mt-1 text-xs text-slate-500">

                          {item.city}, {item.country}

                        </div>

                      </td>

                      <td className="px-5 py-4 text-slate-700">

                        {item.organizerName}

                      </td>

                      <td className="px-5 py-4">

                        <div className="font-medium text-slate-800">

                          {item.categoryName}

                        </div>

                        <div className="mt-1 text-xs text-slate-500">

                          {item.customEventTypeLabel ||
                            item.eventTypeName}

                        </div>

                      </td>

                      <td className="px-5 py-4 text-xs text-slate-600">

                        {item.submittedAt
                          ? new Date(
                              item.submittedAt
                            ).toLocaleString()
                          : "—"}

                      </td>

                      <td className="px-5 py-4">

                        <StatusBadge
                          tone={statusToTone(item.status)}
                        >

                          {item.status}

                        </StatusBadge>

                      </td>

                      <td className="px-5 py-4 text-right">

                        <Link
                          to={`/admin/events/${item.eventId}/review`}
                          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                        >

                          <Eye className="h-4 w-4" />

                          Inspect

                        </Link>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}