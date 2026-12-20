"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MapPin,
  Monitor,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiFetch, formatDate, formatMoney, getInitials } from "@/lib/api";
import type { Review, ReviewSummary, Tuition } from "@/lib/types";
import { EmptyState } from "@/components/empty-state";

type Eligibility = {
  canReview: boolean;
  hasAcceptedApplication: boolean;
  alreadyReviewed: boolean;
  existingReview?: Review | null;
};

export default function TuitionDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as
    | { role?: string; name?: string; image?: string; plan?: string }
    | undefined;
  const [tuition, setTuition] = useState<Tuition | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyOpen, setApplyOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [schedule, setSchedule] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const [applied, setApplied] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<ReviewSummary>({
    averageRating: 0,
    totalReviews: 0,
  });
  const [eligibility, setEligibility] = useState<Eligibility>({
    canReview: false,
    hasAcceptedApplication: false,
    alreadyReviewed: false,
  });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ data: Tuition }>(`/tuitions/${params.id}`, { auth: false }),
      apiFetch<{ data: Review[]; summary: ReviewSummary }>(
        `/tuitions/${params.id}/reviews`,
        { auth: false },
      ),
    ])
      .then(([tuitionResult, reviewResult]) => {
        if (!active) return;
        setTuition(tuitionResult.data);
        setReviews(reviewResult.data || []);
        setSummary(
          reviewResult.summary || { averageRating: 0, totalReviews: 0 },
        );
      })
      .catch((error) => {
        if (active)
          toast.error(
            error instanceof Error ? error.message : "Tuition not found.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  useEffect(() => {
    if (session?.user && user?.role === "student") {
      apiFetch<{ data: Tuition[]; ids?: string[] }>("/users/bookmarks")
        .then((result) =>
          setSaved(
            (result.ids || (result.data || []).map((item) => item.id)).includes(
              params.id,
            ),
          ),
        )
        .catch(() => {});
      apiFetch<{ data: { tuitionId: string }[] }>("/applications/me")
        .then((result) =>
          setApplied(
            (result.data || []).some((item) => item.tuitionId === params.id),
          ),
        )
        .catch(() => {});
      apiFetch<{ data: Eligibility }>(
        `/tuitions/${params.id}/reviews/eligibility`,
      )
        .then((result) => setEligibility(result.data))
        .catch(() => {});
    } else {
      setSaved(false);
      setApplied(false);
      setEligibility({
        canReview: false,
        hasAcceptedApplication: false,
        alreadyReviewed: false,
      });
    }
  }, [session, user?.role, params.id]);

  useEffect(() => {
    if (!applyOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setApplyOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [applyOpen]);

  async function submitApplication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/applications", {
        method: "POST",
        body: JSON.stringify({
          tuitionId: params.id,
          phone,
          preferredSchedule: schedule,
          studentNote: note,
        }),
      });
      toast.success("Your application is on its way!");
      setApplyOpen(false);
      router.push("/dashboard/student/my-applications");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your application.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = comment.trim();
    if (trimmed.length < 10)
      return toast.error("Please write at least 10 characters of feedback.");
    if (trimmed.length > 1000)
      return toast.error("Feedback must be 1000 characters or fewer.");
    setReviewSubmitting(true);
    try {
      const result = await apiFetch<{
        data: Review;
        summary: ReviewSummary;
        message: string;
      }>(`/tuitions/${params.id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, feedback: trimmed, comment: trimmed }),
      });
      setReviews((prev) => [result.data, ...prev]);
      if (result.summary) setSummary(result.summary);
      setEligibility((prev) => ({
        ...prev,
        canReview: false,
        alreadyReviewed: true,
        existingReview: result.data,
      }));
      setComment("");
      setRating(5);
      toast.success(result.message || "Thank you for sharing your review!");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your review.",
      );
    } finally {
      setReviewSubmitting(false);
    }
  }

  async function toggleSaved() {
    if (bookmarkBusy) return;
    setBookmarkBusy(true);
    try {
      if (saved) {
        await apiFetch(`/users/bookmarks/${params.id}`, { method: "DELETE" });
        setSaved(false);
        toast.success("Removed from saved tuitions.");
      } else {
        await apiFetch(`/users/bookmarks/${params.id}`, { method: "POST" });
        setSaved(true);
        toast.success("Saved to your list.");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not update saved tuitions.";
      if (/upgrade to pro/i.test(message))
        return void toast.error(message, {
          action: {
            label: "Upgrade to Pro",
            onClick: () => router.push("/pricing"),
          },
        });
      toast.error(message);
    } finally {
      setBookmarkBusy(false);
    }
  }

  if (loading)
    return (
      <div className="route-loading">
        <div className="loading-mark">
          <span />
        </div>
        <p>Loading tuition details…</p>
      </div>
    );
  if (!tuition)
    return (
      <div className="container" style={{ padding: "70px 0" }}>
        <EmptyState
          title="This tuition isn't available"
          description="It may have been closed or removed. Explore other approved opportunities."
          actionHref="/tuitions"
          actionLabel="Browse tuitions"
        />
      </div>
    );

  const isStudent = user?.role === "student";
  const canApply = isStudent && !applied;
  return (
    <section className="detail-page">
      <div className="container-wide">
        <div className="breadcrumbs">
          <Link href="/tuitions">
            <ArrowLeft size={13} /> Browse tuitions
          </Link>
          <span>·</span>
          <strong>{tuition.subject}</strong>
        </div>
        <div className="detail-layout">
          <div className="detail-main">
            <img
              src={tuition.bannerImage}
              alt={tuition.title}
              className="detail-cover"
            />
            <div style={{ marginTop: 23 }} className="detail-chip-row">
              <span className="detail-chip">{tuition.subject}</span>
              <span className="detail-chip">{tuition.classLevel}</span>
              <span className="detail-chip">{tuition.mode}</span>
              {summary.totalReviews > 0 && (
                <span className="detail-chip review-summary-chip">
                  <Star
                    size={12}
                    fill="currentColor"
                    style={{ verticalAlign: "-1px", marginRight: 4 }}
                  />
                  {summary.averageRating.toFixed(1)} ({summary.totalReviews}{" "}
                  {summary.totalReviews === 1 ? "review" : "reviews"})
                </span>
              )}
            </div>
            <h1>{tuition.title}</h1>
            <div className="detail-chip-row">
              <span className="detail-chip">
                <MapPin
                  size={12}
                  style={{ verticalAlign: "-2px", marginRight: 5 }}
                />{" "}
                {tuition.location}
              </span>
              <span className="detail-chip">
                <CalendarDays
                  size={12}
                  style={{ verticalAlign: "-2px", marginRight: 5 }}
                />{" "}
                {tuition.daysPerWeek} days / week
              </span>
            </div>
            <div className="detail-section">
              <h3>About this learning opportunity</h3>
              <p>{tuition.description}</p>
            </div>
            <div className="detail-section">
              <h3>What to expect</h3>
              <p>
                You'll work through a structured learning plan with a dedicated
                mentor. Share your goals and preferred schedule in your
                application so the tutor can understand what support will help
                you most.
              </p>
            </div>
            <div className="detail-section">
              <h3>Learning format</h3>
              <p>
                {tuition.mode === "Online"
                  ? "Online sessions offer flexible learning from wherever you feel comfortable. The tutor will share the meeting details after accepting your application."
                  : `In-person sessions are based around ${tuition.location}. Confirm the exact venue and availability with the tutor after your application is accepted.`}
              </p>
            </div>
            <div id="reviews" className="detail-section reviews-section">
              <div className="reviews-header">
                <div>
                  <h3>Student reviews & ratings</h3>
                  <p>
                    {summary.totalReviews > 0
                      ? "Verified feedback from students accepted into this tuition."
                      : "Be the first accepted student to share your experience."}
                  </p>
                </div>
                <div className="reviews-summary-card">
                  <strong>
                    {summary.totalReviews > 0
                      ? summary.averageRating.toFixed(1)
                      : "—"}
                  </strong>
                  <div>
                    <span
                      className="review-stars"
                      aria-label={`Average rating ${summary.averageRating} out of 5`}
                    >
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star
                          key={value}
                          size={14}
                          fill={
                            value <= Math.round(summary.averageRating)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      ))}
                    </span>
                    <small>
                      {summary.totalReviews}{" "}
                      {summary.totalReviews === 1 ? "review" : "reviews"}
                    </small>
                  </div>
                </div>
              </div>

              {eligibility.canReview ? (
                <form className="review-form-card" onSubmit={submitReview}>
                  <strong>Share your review</strong>
                  <div
                    className="star-picker"
                    role="radiogroup"
                    aria-label="Select rating"
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        className={value <= rating ? "active" : ""}
                        aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                        aria-checked={rating === value}
                        role="radio"
                        onClick={() => setRating(value)}
                      >
                        <Star
                          size={20}
                          fill={value <= rating ? "currentColor" : "none"}
                        />
                      </button>
                    ))}
                    <span>{rating} / 5</span>
                  </div>
                  <textarea
                    className="form-textarea"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    minLength={10}
                    maxLength={1000}
                    required
                    placeholder="Describe how this tuition helped you learn, the mentor's teaching style, and what stood out…"
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      type="submit"
                      className="button button-dark button-small"
                      disabled={reviewSubmitting}
                    >
                      {reviewSubmitting ? (
                        <>
                          <LoaderCircle size={14} className="spin" />{" "}
                          Submitting…
                        </>
                      ) : (
                        "Submit review"
                      )}
                    </button>
                    <small className="form-help">
                      {comment.trim().length} / 1000 characters
                    </small>
                  </div>
                </form>
              ) : isStudent ? (
                <div
                  className="role-notice"
                  style={{ marginTop: 14, marginBottom: 18 }}
                >
                  <CheckCircle2 size={16} />
                  <span>
                    {eligibility.alreadyReviewed
                      ? `You have already submitted a review for this tuition${eligibility.existingReview ? ` (${eligibility.existingReview.rating}/5 stars).` : "."}`
                      : "Reviews are available to students once their application is accepted by the tutor."}
                  </span>
                </div>
              ) : null}

              {reviews.length ? (
                <div className="reviews-list">
                  {reviews.map((review) => (
                    <article className="review-card" key={review.id}>
                      <div className="review-card-head">
                        <div className="review-author">
                          {review.studentImage ? (
                            <img
                              src={review.studentImage}
                              alt={review.studentName}
                            />
                          ) : (
                            <span
                              className="mentor-mini-avatar"
                              style={{ width: 34, height: 34, fontSize: 12 }}
                            >
                              {getInitials(review.studentName)}
                            </span>
                          )}
                          <div>
                            <strong>{review.studentName}</strong>
                            <small>
                              {formatDate(review.createdAt || undefined)}
                            </small>
                          </div>
                        </div>
                        <span
                          className="review-stars"
                          aria-label={`${review.rating} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((value) => (
                            <Star
                              key={value}
                              size={13}
                              fill={
                                value <= review.rating ? "currentColor" : "none"
                              }
                            />
                          ))}
                        </span>
                      </div>
                      <p>{review.feedback || review.comment}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="reviews-empty">No student reviews yet.</p>
              )}
            </div>
          </div>
          <aside className="detail-side-card">
            <div className="detail-price">
              <small>Monthly tuition fee</small>
              <strong>{formatMoney(tuition.monthlyFee)}</strong>
              <span>per month · discuss details with tutor</span>
            </div>
            <div
              className="detail-section"
              style={{ paddingBottom: 0, borderBottom: 0, marginTop: 18 }}
            >
              <h3>Tuition at a glance</h3>
              <p>
                <Clock3
                  size={13}
                  style={{ verticalAlign: "-2px", marginRight: 6 }}
                />{" "}
                {tuition.daysPerWeek} days per week
              </p>
              <p style={{ marginTop: 10 }}>
                <Monitor
                  size={13}
                  style={{ verticalAlign: "-2px", marginRight: 6 }}
                />{" "}
                {tuition.mode} learning
              </p>
              <p style={{ marginTop: 10 }}>
                <ShieldCheck
                  size={13}
                  style={{ verticalAlign: "-2px", marginRight: 6 }}
                />{" "}
                Reviewed listing
              </p>
            </div>
            {applied ? (
              <>
                <div className="role-notice">
                  <CheckCircle2 size={17} />
                  <span>
                    You have already applied to this tuition. Track the tutor's
                    response in your applications.
                  </span>
                </div>
                <Link
                  href="/dashboard/student/my-applications"
                  className="button button-outline"
                  style={{ width: "100%", marginBottom: 9 }}
                >
                  View my applications <ArrowUpRight size={15} />
                </Link>
              </>
            ) : canApply ? (
              <button
                className="button button-dark"
                onClick={() => setApplyOpen(true)}
              >
                Apply for this tuition <ArrowUpRight size={16} />
              </button>
            ) : !user ? (
              <Link
                href={`/sign-in?redirect=${encodeURIComponent(`/tuitions/${params.id}`)}`}
                className="button button-dark"
              >
                Sign in to apply <ArrowUpRight size={16} />
              </Link>
            ) : (
              <div className="role-notice">
                <ShieldCheck size={17} />
                <span>
                  Applications are reserved for Student accounts. You can still
                  explore the listing and share it with a learner.
                </span>
              </div>
            )}
            {isStudent && (
              <button
                className="button button-outline"
                onClick={toggleSaved}
                disabled={bookmarkBusy}
                style={{ width: "100%" }}
              >
                <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
                {bookmarkBusy
                  ? "Updating…"
                  : saved
                    ? "Saved to your list"
                    : "Save this tuition"}
              </button>
            )}
            <p className="detail-note">
              No payment is required to apply. The tutor will review your
              request and respond through the platform.
            </p>
            <div className="tutor-summary">
              {tuition.tutor?.image ? (
                <img src={tuition.tutor.image} alt={tuition.tutor.name} />
              ) : (
                <div className="tutor-summary-fallback">
                  {(tuition.tutorName || "M")
                    .split(" ")
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")}
                </div>
              )}
              <div>
                <strong>{tuition.tutor?.name || tuition.tutorName}</strong>
                {tuition.tutorPlan === "pro" && (
                  <span className="mentor-pro-badge">PRO MENTOR</span>
                )}
                <span>Verified MentorLagbe tutor · {tuition.mode}</span>
                {tuition.tutor?.bio && <p>{tuition.tutor.bio}</p>}
              </div>
            </div>
          </aside>
        </div>
      </div>
      {applyOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setApplyOpen(false);
          }}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="apply-title"
          >
            <div className="modal-header">
              <div>
                <span className="eyebrow">
                  <i /> ONE SMALL STEP
                </span>
                <h2 id="apply-title">Apply for this tuition</h2>
                <p>Share a little about how you would like to learn.</p>
              </div>
              <button
                className="modal-close"
                onClick={() => setApplyOpen(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <form className="apply-form" onSubmit={submitApplication}>
              <label>
                Phone number
                <input
                  className="field-control"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                  minLength={7}
                  placeholder="e.g. +880 17xx-xxxxxx"
                />
              </label>
              <label>
                Preferred schedule
                <input
                  className="field-control"
                  value={schedule}
                  onChange={(event) => setSchedule(event.target.value)}
                  required
                  minLength={3}
                  placeholder="e.g. Weekdays after 6 PM"
                />
              </label>
              <label>
                Learning note
                <textarea
                  className="form-textarea"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Tell the tutor what you want to work on…"
                  maxLength={800}
                />
              </label>
              <button
                className="button button-dark"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Sending application…" : "Submit application"}{" "}
                <ArrowUpRight size={15} />
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
