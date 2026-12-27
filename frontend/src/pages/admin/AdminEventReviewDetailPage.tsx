import { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import {
  useMutation,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";

import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  FileWarning,
  Globe,
  MapPin,
  XCircle,
  FileText,
  ShieldCheck
} from "lucide-react";

import { Navbar } from "../../components/Navbar";

import {
  StatusBadge,
  statusToTone
} from "../../components/StatusBadge";

import {
  approveAdminEvent,
  downloadAdminEventDocument,
  fetchAdminEventMediaBlobUrl,
  getAdminEventReviewDetail,
  publishAdminEvent,
  rejectAdminEvent,
  requestChangesAdminEvent
} from "../../services/adminReviewService";


type DecisionModalType =
  | "APPROVE"
  | "REJECT"
  | "CHANGES"
  | null;


export function AdminEventReviewDetailPage() {

  const { id } = useParams<{ id: string }>();

  const queryClient = useQueryClient();

  const [posterUrl, setPosterUrl] =
    useState<string | null>(null);

  const [modal, setModal] =
    useState<DecisionModalType>(null);

  const [reason, setReason] = useState("");

  const [notes, setNotes] = useState("");

  const [publishImmediately, setPublishImmediately] =
    useState(true);

  const [actionError, setActionError] =
    useState<string | null>(null);


  const detailQuery = useQuery({
    queryKey: ["admin-event-review-detail", id],

    queryFn: () =>
      getAdminEventReviewDetail(id!),

    enabled: Boolean(id)
  });

  const detail = detailQuery.data;

  const event = detail?.event;


  // Load event poster

  useEffect(() => {

    let activeUrl: string | null = null;
    let cancelled = false;

    const poster = event?.media.find(
      (m) => m.mediaType === "POSTER"
    );

    if (event && poster) {

      fetchAdminEventMediaBlobUrl(
        event.id,
        poster.id
      )
        .then((url) => {

          if (cancelled) {
            URL.revokeObjectURL(url);
            return;
          }

          activeUrl = url;
          setPosterUrl(url);

        })
        .catch(() => {

          if (!cancelled) {
            setPosterUrl(null);
          }

        });

    } else {

      setPosterUrl(null);

    }

    return () => {

      cancelled = true;

      if (activeUrl) {
        URL.revokeObjectURL(activeUrl);
      }

    };

  }, [event]);


  // Refresh dashboard data after review

  const invalidate = () => {

    queryClient.invalidateQueries({
      queryKey: [
        "admin-event-review-detail",
        id
      ]
    });

    queryClient.invalidateQueries({
      queryKey: ["admin-event-reviews"]
    });

  };


  // Reset review form

  const resetDecision = () => {

    setModal(null);
    setNotes("");
    setReason("");
    setActionError(null);

  };


  // Approve event

  const approveMutation = useMutation({

    mutationFn: () =>
      approveAdminEvent(id!, {
        notes,
        publishImmediately
      }),

    onSuccess: () => {

      resetDecision();
      invalidate();

    },

    onError: (err: unknown) => {

      setActionError(
        (
          err as {
            response?: {
              data?: {
                message?: string
              }
            }
          }
        )?.response?.data?.message ||
        "Failed to approve event."
      );

    }

  });


  // Publish event

  const publishMutation = useMutation({

    mutationFn: () =>
      publishAdminEvent(id!, {}),

    onSuccess: () => {

      setActionError(null);
      invalidate();

    },

    onError: (err: unknown) => {

      setActionError(
        (
          err as {
            response?: {
              data?: {
                message?: string
              }
            }
          }
        )?.response?.data?.message ||
        "Failed to publish event."
      );

    }

  });


  // Reject event

  const rejectMutation = useMutation({

    mutationFn: () =>
      rejectAdminEvent(id!, {
        reason,
        notes
      }),

    onSuccess: () => {

      resetDecision();
      invalidate();

    },

    onError: (err: unknown) => {

      setActionError(
        (
          err as {
            response?: {
              data?: {
                message?: string
              }
            }
          }
        )?.response?.data?.message ||
        "Rejection reason or notes are required."
      );

    }

  });


  // Request changes

  const changesMutation = useMutation({

    mutationFn: () =>
      requestChangesAdminEvent(id!, {
        reason,
        notes
      }),

    onSuccess: () => {

      resetDecision();
      invalidate();

    },

    onError: (err: unknown) => {

      setActionError(
        (
          err as {
            response?: {
              data?: {
                message?: string
              }
            }
          }
        )?.response?.data?.message ||
        "Remarks describing required changes are required."
      );

    }

  });


  const isProcessing =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    changesMutation.isPending ||
    publishMutation.isPending;


  return (

    <div className="min-h-screen bg-[#f5f6f9] text-slate-900">

      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">


        {/* Page Header */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <Link
            to="/admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
          >

            <ArrowLeft className="h-4 w-4" />

            Back to Review Queue

          </Link>

          <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600">

            <ShieldCheck className="h-4 w-4" />

            Admin Event Review

          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">

            Event Submission Review

          </h1>

          <p className="mt-1 text-sm text-slate-600">

            Verify event information, organizer details
            and supporting documents before approval.

          </p>

        </section>


        {/* Review Actions */}

        {event && (

          <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">

            <div className="flex items-center gap-2">

              <span className="text-sm font-semibold text-slate-600">

                Current Status:

              </span>

              <StatusBadge
                tone={statusToTone(event.status)}
              >

                {event.status}

              </StatusBadge>

            </div>


            <div className="flex flex-wrap gap-2">

              {event.status === "PENDING_REVIEW" && (

                <>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {

                      setActionError(null);
                      setModal("APPROVE");

                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >

                    <CheckCircle2 className="h-4 w-4" />

                    Approve

                  </button>


                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {

                      setActionError(null);
                      setModal("CHANGES");

                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                  >

                    <FileWarning className="h-4 w-4" />

                    Request Changes

                  </button>


                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {

                      setActionError(null);
                      setModal("REJECT");

                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >

                    <XCircle className="h-4 w-4" />

                    Reject

                  </button>

                </>

              )}


              {event.status === "APPROVED" && (

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() =>
                    publishMutation.mutate()
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >

                  <Globe className="h-4 w-4" />

                  Publish Event

                </button>

              )}

            </div>

          </section>

        )}


        {/* Error Message */}

        {actionError && (

          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >

            {actionError}

          </div>

        )}


        {/* Loading */}

        {detailQuery.isLoading ? (

          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">

            Loading event submission...

          </div>

        ) : !detail || !event ? (

          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

            Event submission not found.

          </div>

        ) : (


          <div className="grid gap-6 lg:grid-cols-3">


            {/* Main Event Information */}

            <div className="space-y-6 lg:col-span-2">


              <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">


                {posterUrl && (

                  <img
                    src={posterUrl}
                    alt={`${event.title} poster`}
                    className="h-64 w-full rounded-xl border border-slate-200 object-cover"
                  />

                )}


                <h2 className="text-2xl font-bold text-slate-900">

                  {event.title}

                </h2>


                <div className="flex flex-wrap gap-2 text-xs font-semibold">

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700">

                    {event.categoryName}

                  </span>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">

                    {event.eventTypeCode === "OTHER" &&
                    event.customEventTypeLabel
                      ? `${event.eventTypeName}: ${event.customEventTypeLabel}`
                      : event.eventTypeName}

                  </span>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">

                    {event.seatingMode}

                  </span>

                </div>


                <p className="whitespace-pre-line text-sm leading-6 text-slate-700">

                  {event.description}

                </p>


                <div className="grid gap-5 border-t border-slate-200 pt-5 text-sm sm:grid-cols-2">


                  <div className="flex items-start gap-3">

                    <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">

                      <Calendar className="h-5 w-5" />

                    </div>

                    <div>

                      <div className="font-semibold text-slate-900">

                        Schedule

                      </div>

                      <div className="mt-1 text-xs text-slate-600">

                        {new Date(
                          event.startAt
                        ).toLocaleString()}

                        {" – "}

                        {new Date(
                          event.endAt
                        ).toLocaleString()}

                      </div>

                      <div className="mt-1 text-xs text-slate-500">

                        Timezone: {event.timezone}

                      </div>

                    </div>

                  </div>


                  <div className="flex items-start gap-3">

                    <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">

                      <MapPin className="h-5 w-5" />

                    </div>

                    <div>

                      <div className="font-semibold text-slate-900">

                        {event.venueName}

                      </div>

                      <div className="mt-1 text-xs text-slate-600">

                        {event.address},{" "}
                        {event.city},{" "}
                        {event.state},{" "}
                        {event.country}

                      </div>

                    </div>

                  </div>


                </div>

              </section>


              {/* Supporting Documents */}

              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">


                <div className="mb-4 flex items-center gap-2">

                  <FileText className="h-5 w-5 text-indigo-600" />

                  <h2 className="text-base font-bold text-slate-900">

                    Supporting Documents

                  </h2>

                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">

                    {event.documents.length}

                  </span>

                </div>


                {event.documents.length === 0 ? (

                  <p className="text-sm text-slate-500">

                    No supporting documents uploaded.

                  </p>

                ) : (

                  <ul className="divide-y divide-slate-200">

                    {event.documents.map((doc) => (

                      <li
                        key={doc.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-4"
                      >

                        <div>

                          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">

                            {doc.documentType}

                          </span>

                          <div className="mt-2 text-sm font-medium text-slate-800">

                            {doc.originalFilename}

                          </div>

                        </div>


                        <button
                          type="button"
                          onClick={() =>
                            downloadAdminEventDocument(
                              event.id,
                              doc.id,
                              doc.originalFilename
                            )
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >

                          <Download className="h-4 w-4" />

                          Download

                        </button>

                      </li>

                    ))}

                  </ul>

                )}

              </section>


            </div>


            {/* Right Sidebar */}

            <aside className="space-y-6">


              {/* Organizer Profile */}

              <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">


                <div className="flex items-center gap-2">

                  <Building2 className="h-5 w-5 text-indigo-600" />

                  <h2 className="font-bold text-slate-900">

                    Organizer Profile

                  </h2>

                </div>


                <div className="space-y-2 text-sm text-slate-600">

                  <div className="font-semibold text-slate-900">

                    {event.organizerName}

                  </div>

                  <div className="break-all">

                    Email: {detail.organizerEmail}

                  </div>

                  <div>

                    Phone: {detail.organizerPhone}

                  </div>

                  <div>

                    Location: {detail.organizerCity},{" "}
                    {detail.organizerCountry}

                  </div>

                  <div className="pt-2">

                    <StatusBadge
                      tone={statusToTone(
                        detail.organizerStatus
                      )}
                    >

                      {detail.organizerStatus}

                    </StatusBadge>

                  </div>

                </div>

              </section>


              {/* Review Audit History */}

              <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">


                <h2 className="font-bold text-slate-900">

                  Review Audit History

                </h2>


                {detail.reviewHistory.length === 0 ? (

                  <p className="text-sm text-slate-500">

                    No review actions recorded yet.

                  </p>

                ) : (

                  <ul className="space-y-3">

                    {detail.reviewHistory.map((item) => (

                      <li
                        key={item.id}
                        className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                      >

                        <div className="flex flex-wrap items-center justify-between gap-2">

                          <span className="font-semibold text-slate-900">

                            {item.action}

                          </span>

                          <span className="text-slate-500">

                            {new Date(
                              item.createdAt
                            ).toLocaleString()}

                          </span>

                        </div>

                        <div className="text-slate-600">

                          By: {item.actorName}

                        </div>

                        {item.reason && (

                          <div className="text-slate-800">

                            <span className="font-semibold">

                              Reason:

                            </span>

                            {" "}{item.reason}

                          </div>

                        )}

                        {item.notes && (

                          <div className="text-slate-700">

                            {item.notes}

                          </div>

                        )}

                      </li>

                    ))}

                  </ul>

                )}

              </section>


            </aside>

          </div>

        )}


        {/* Decision Modal */}

        {modal && (

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          >

            <div className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">


              <h2
                id="review-modal-title"
                className="text-xl font-bold text-slate-900"
              >

                {modal === "APPROVE"
                  ? "Approve Event Submission"
                  : modal === "REJECT"
                    ? "Reject Event Submission"
                    : "Request Changes"}

              </h2>


              {actionError && (

                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >

                  {actionError}

                </div>

              )}


              {modal !== "APPROVE" && (

                <div>

                  <label
                    htmlFor="review-reason"
                    className="block text-sm font-semibold text-slate-700"
                  >

                    Reason / Summary *

                  </label>

                  <input
                    id="review-reason"
                    type="text"
                    value={reason}
                    onChange={(e) =>
                      setReason(e.target.value)
                    }
                    placeholder="Enter reason for decision"
                    className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />

                </div>

              )}


              <div>

                <label
                  htmlFor="review-notes"
                  className="block text-sm font-semibold text-slate-700"
                >

                  {modal === "APPROVE"
                    ? "Approval Notes (optional)"
                    : "Detailed Remarks *"}

                </label>

                <textarea
                  id="review-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) =>
                    setNotes(e.target.value)
                  }
                  placeholder="Provide feedback for the organizer..."
                  className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

              </div>


              {modal === "APPROVE" && (

                <label className="flex items-center gap-2 text-sm text-slate-700">

                  <input
                    type="checkbox"
                    checked={publishImmediately}
                    onChange={(e) =>
                      setPublishImmediately(
                        e.target.checked
                      )
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />

                  Publish event immediately upon approval

                </label>

              )}


              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">


                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={resetDecision}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >

                  Cancel

                </button>


                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {

                    if (modal === "APPROVE") {

                      approveMutation.mutate();

                    } else if (modal === "REJECT") {

                      rejectMutation.mutate();

                    } else {

                      changesMutation.mutate();

                    }

                  }}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                    modal === "REJECT"
                      ? "bg-red-600 hover:bg-red-700"
                      : modal === "APPROVE"
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-indigo-600 hover:bg-indigo-700"
                  }`}
                >

                  {isProcessing
                    ? "Processing..."
                    : "Confirm"}

                </button>


              </div>

            </div>

          </div>

        )}

      </main>

    </div>

  );

}