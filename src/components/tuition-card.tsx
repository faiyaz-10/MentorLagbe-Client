import Link from "next/link";
import { ArrowUpRight, Bookmark, CalendarDays, MapPin, Monitor, Star } from "lucide-react";
import { formatMoney } from "@/lib/api";
import type { Tuition } from "@/lib/types";

const fallbackImage = "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200";

export function TuitionCard({
  tuition,
  compact = false,
  saved = false,
  bookmarkBusy = false,
  onToggleBookmark,
}: {
  tuition: Tuition;
  compact?: boolean;
  saved?: boolean;
  bookmarkBusy?: boolean;
  onToggleBookmark?: (tuitionId: string) => void;
}) {
  const initials = (tuition.tutorName || "M").split(" ").slice(0, 2).map((part) => part[0]).join("");
  const hasRating = Boolean(tuition.reviewCount && tuition.reviewCount > 0);
  return (
    <article className={`tuition-card tcard ${compact ? "tuition-card-compact" : ""}`}>
      <div className="tuition-image-link tcard-media">
        <Link href={`/tuitions/${tuition.id}`} className="tcard-media-link" aria-label={`View ${tuition.title}`}>
          <img src={tuition.bannerImage || fallbackImage} alt={`${tuition.subject} tuition`} className="tuition-cover" loading="lazy" />
          <span className="tcard-scrim" aria-hidden="true" />
        </Link>
        <span className="tuition-subject-tag">{tuition.subject}</span>
        <span className="tcard-mode"><Monitor size={12} /> {tuition.mode}</span>
        <span className="tcard-price-chip">{formatMoney(tuition.monthlyFee)}<small>/mo</small></span>
        {onToggleBookmark && (
          <button
            type="button"
            className={`tcard-bookmark ${saved ? "is-saved" : ""}`}
            aria-label={saved ? `Remove ${tuition.title} from saved tuitions` : `Save ${tuition.title}`}
            aria-pressed={saved}
            disabled={bookmarkBusy}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onToggleBookmark(tuition.id);
            }}
            title={saved ? "Remove from saved" : "Save tuition"}
          >
            <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
          </button>
        )}
      </div>

      <div className="tuition-card-body tcard-body">
        <div className="tcard-meta">
          <span>{tuition.classLevel}</span>
          <span className="dot-sep" />
          <span><CalendarDays size={12} /> {tuition.daysPerWeek} days/wk</span>
          {hasRating && (
            <>
              <span className="dot-sep" />
              <span className="tcard-rating"><Star size={12} fill="currentColor" /> {tuition.averageRating?.toFixed(1)} ({tuition.reviewCount})</span>
            </>
          )}
        </div>

        <h3 className="tcard-title"><Link href={`/tuitions/${tuition.id}`}>{tuition.title}</Link></h3>

        <div className="tcard-tutor">
          <span className="mentor-mini-avatar">{initials}</span>
          <span className="tcard-tutor-name">with <strong>{tuition.tutorName || "Mentor"}</strong></span>
          {tuition.tutorPlan === "pro" && <span className="mentor-pro-badge">PRO</span>}
        </div>

        <div className="tcard-location">
          <MapPin size={13} />
          <span>{tuition.location || tuition.mode}</span>
        </div>

        <div className="tuition-card-footer tcard-footer">
          <Link href={`/tuitions/${tuition.id}`} className="tuition-view-details tcard-cta">
            View Details <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
