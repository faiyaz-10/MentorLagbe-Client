"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, publicFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Tuition } from "@/lib/types";
import { TuitionCard } from "@/components/tuition-card";
import { EmptyState } from "@/components/empty-state";

const subjects = [
  "All subjects",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Programming",
  "ICT",
  "Accounting",
  "Economics",
];
const levels = [
  "All levels",
  "Class 1–5",
  "Class 6–8",
  "Class 9–10",
  "HSC (Class 11–12)",
  "Admission Test",
  "University / Beginner",
  "IELTS / Adult Learner",
];
const PAGE_SIZE = 9;

type PaginationMeta = {
  page: number;
  currentPage?: number;
  limit: number;
  total: number;
  totalItems?: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
};

function pageWindow(page: number, totalPages: number) {
  const size = Math.min(7, totalPages);
  let start = Math.max(1, page - 3);
  if (start + size - 1 > totalPages) start = Math.max(1, totalPages - size + 1);
  return Array.from({ length: size }, (_, index) => start + index);
}

function BrowseTuitionsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;
  const urlSubject = searchParams.get("subject") || "";
  const urlSearch = searchParams.get("search") || "";

  const [search, setSearch] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch.trim());
  const [subject, setSubject] = useState(
    urlSubject && subjects.includes(urlSubject) ? urlSubject : "All subjects",
  );
  const [classLevel, setClassLevel] = useState("All levels");
  const [mode, setMode] = useState("All modes");
  const [listings, setListings] = useState<Tuition[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [bookmarkBusyId, setBookmarkBusyId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = search.trim();
      setDebouncedSearch((prev) => {
        if (prev !== next) setPage(1);
        return next;
      });
    }, 320);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (urlSubject && subjects.includes(urlSubject)) {
      setSubject((prev) => (prev === urlSubject ? prev : urlSubject));
      setPage(1);
    }
    if (urlSearch) {
      setSearch((prev) => (prev === urlSearch ? prev : urlSearch));
      setDebouncedSearch((prev) =>
        prev === urlSearch.trim() ? prev : urlSearch.trim(),
      );
      setPage(1);
    }
  }, [urlSubject, urlSearch]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (subject !== "All subjects") params.set("subject", subject);
    if (classLevel !== "All levels") params.set("classLevel", classLevel);
    if (mode !== "All modes") params.set("mode", mode);
    publicFetch<{ data: Tuition[]; pagination: PaginationMeta }>(
      `/tuitions?${params.toString()}`,
    )
      .then((result) => {
        if (!active) return;
        setListings(result.data || []);
        const meta = result.pagination || {
          page: 1,
          limit: PAGE_SIZE,
          total: 0,
          totalPages: 1,
        };
        setPagination({
          page: meta.currentPage || meta.page || 1,
          limit: meta.limit || PAGE_SIZE,
          total: meta.totalItems ?? meta.total ?? 0,
          totalPages: meta.totalPages || 1,
          hasNextPage: meta.hasNextPage ?? meta.page < meta.totalPages,
          hasPreviousPage: meta.hasPreviousPage ?? meta.page > 1,
        });
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof Error ? err.message : "Could not load tuitions.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, debouncedSearch, subject, classLevel, mode]);

  useEffect(() => {
    if (!session?.user || user?.role !== "student") {
      setSavedIds(new Set());
      return;
    }
    let active = true;
    apiFetch<{ data: Tuition[]; ids?: string[] }>("/users/bookmarks")
      .then((result) => {
        if (!active) return;
        const ids = result.ids || (result.data || []).map((item) => item.id);
        setSavedIds(new Set(ids));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session?.user, user?.role]);

  const toggleBookmark = useCallback(
    async (tuitionId: string) => {
      if (!session?.user) {
        toast.error("Please sign in as a student to save tuitions.");
        router.push("/sign-in?redirect=%2Ftuitions");
        return;
      }
      if (user?.role !== "student") {
        toast.error("Only student accounts can bookmark tuitions.");
        return;
      }
      const isSaved = savedIds.has(tuitionId);
      setBookmarkBusyId(tuitionId);
      try {
        if (isSaved) {
          await apiFetch(`/users/bookmarks/${tuitionId}`, { method: "DELETE" });
          setSavedIds((prev) => {
            const next = new Set(prev);
            next.delete(tuitionId);
            return next;
          });
          toast.success("Removed from saved tuitions.");
        } else {
          await apiFetch(`/users/bookmarks/${tuitionId}`, { method: "POST" });
          setSavedIds((prev) => new Set(prev).add(tuitionId));
          toast.success("Saved to your shortlist.");
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Could not update saved tuitions.";
        if (/upgrade to pro/i.test(message)) {
          toast.error(message, {
            action: {
              label: "Upgrade to Pro",
              onClick: () => router.push("/pricing"),
            },
          });
        } else {
          toast.error(message);
        }
      } finally {
        setBookmarkBusyId(null);
      }
    },
    [session?.user, user?.role, savedIds, router],
  );

  function changeFilter(setter: (value: string) => void, value: string) {
    setter(value);
    setPage(1);
  }
  function clearAllFilters() {
    setSearch("");
    setDebouncedSearch("");
    setSubject("All subjects");
    setClassLevel("All levels");
    setMode("All modes");
    setPage(1);
    if (urlSearch || urlSubject) router.replace("/tuitions");
  }

  const hasActiveFilters = Boolean(
    search.trim() ||
    subject !== "All subjects" ||
    classLevel !== "All levels" ||
    mode !== "All modes",
  );
  const pages = useMemo(
    () => pageWindow(pagination.page, pagination.totalPages),
    [pagination.page, pagination.totalPages],
  );
  const startItem =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.total,
    pagination.page * pagination.limit,
  );

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-inner">
          <div className="breadcrumbs">
            <Link href="/">Home</Link>
            <span>·</span>
            <strong>Find a tutor</strong>
          </div>
          <span className="eyebrow">
            <i /> A better fit starts here
          </span>
          <h1>
            Find the support that{" "}
            <span className="text-highlight">moves you forward.</span>
          </h1>
          <p>
            Explore approved tuition opportunities from experienced tutors.
            Compare the subject, format, schedule and monthly budget that work
            for you.
          </p>
        </div>
      </section>
      <section className="browse-main">
        <div className="container-wide">
          <div className="browse-toolbar">
            <div className="search-field">
              <Search size={17} />
              <input
                aria-label="Search tuition"
                placeholder="Search by subject or tuition title…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className="filter-select"
              aria-label="Filter by subject"
              value={subject}
              onChange={(event) => changeFilter(setSubject, event.target.value)}
            >
              {subjects.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              className="filter-select"
              aria-label="Filter by class level"
              value={classLevel}
              onChange={(event) =>
                changeFilter(setClassLevel, event.target.value)
              }
            >
              {levels.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              className="filter-select"
              aria-label="Filter by mode"
              value={mode}
              onChange={(event) => changeFilter(setMode, event.target.value)}
            >
              <option>All modes</option>
              <option>Online</option>
              <option>Offline</option>
            </select>
          </div>
          <div className="listing-topline">
            <strong>
              <SlidersHorizontal
                size={15}
                style={{
                  verticalAlign: "-3px",
                  marginRight: 7,
                  color: "var(--green)",
                }}
              />{" "}
              Curated opportunities
            </strong>
            <div className="browse-filter-meta">
              <span>
                {loading
                  ? "Finding a good match…"
                  : pagination.total === 0
                    ? "0 tuitions found"
                    : `Showing ${startItem}–${endItem} of ${pagination.total} ${pagination.total === 1 ? "tuition" : "tuitions"}`}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="clear-filters-btn"
                  onClick={clearAllFilters}
                >
                  <RotateCcw size={13} /> Clear all filters
                </button>
              )}
            </div>
          </div>
          {loading ? (
            <div className="browse-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="tuition-card skeleton-card">
                  <div className="skeleton skeleton-image" />
                  <div className="skeleton-body">
                    <div className="skeleton skeleton-line short" />
                    <div className="skeleton skeleton-line" />
                    <div className="skeleton skeleton-line medium" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyState
              title="We couldn't load these listings"
              description={error}
              actionHref="/"
              actionLabel="Back to home"
            />
          ) : listings.length ? (
            <div className="browse-grid">
              {listings.map((tuition) => (
                <TuitionCard
                  key={tuition.id}
                  tuition={tuition}
                  saved={savedIds.has(tuition.id)}
                  bookmarkBusy={bookmarkBusyId === tuition.id}
                  onToggleBookmark={toggleBookmark}
                />
              ))}
            </div>
          ) : (
            <div className="dashboard-panel">
              <EmptyState
                title="No matching tuitions just yet"
                description="Try a different subject, class level or mode. New opportunities are added regularly."
              />
              {hasActiveFilters && (
                <div style={{ textAlign: "center", paddingBottom: 24 }}>
                  <button
                    type="button"
                    className="button button-dark button-small"
                    onClick={clearAllFilters}
                  >
                    <RotateCcw size={14} /> Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
          {!loading && !error && pagination.totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              <button
                disabled={!pagination.hasPreviousPage}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              {pages.map((pageNumber) => (
                <button
                  key={pageNumber}
                  className={pagination.page === pageNumber ? "active" : ""}
                  onClick={() => setPage(pageNumber)}
                  aria-current={
                    pagination.page === pageNumber ? "page" : undefined
                  }
                >
                  {pageNumber}
                </button>
              ))}
              <button
                disabled={!pagination.hasNextPage}
                onClick={() =>
                  setPage((value) => Math.min(pagination.totalPages, value + 1))
                }
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </div>
      </section>
    </>
  );
}

export default function BrowseTuitionsPage() {
  return (
    <Suspense
      fallback={
        <div className="route-loading">
          <div className="loading-mark">
            <span />
          </div>
          <p>Finding tuition opportunities…</p>
        </div>
      }
    >
      <BrowseTuitionsContent />
    </Suspense>
  );
}
