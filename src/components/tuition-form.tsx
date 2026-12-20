"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { UploadField } from "@/components/upload-field";
import type { Tuition } from "@/lib/types";

const initialValues = {
  title: "",
  subject: "Mathematics",
  classLevel: "HSC (Class 11–12)",
  mode: "Online" as "Online" | "Offline",
  location: "",
  monthlyFee: "",
  daysPerWeek: "3",
  description: "",
  bannerImage: "",
};

export function TuitionForm({
  initial,
  onSubmit,
  submitLabel = "Submit for review",
  busy = false,
  onCancel,
}: {
  initial?: Tuition | null;
  onSubmit: (values: Record<string, string>) => Promise<void>;
  submitLabel?: string;
  busy?: boolean;
  onCancel?: () => void;
}) {
  const [values, setValues] = useState(initialValues);
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (initial)
      setValues({
        title: initial.title,
        subject: initial.subject,
        classLevel: initial.classLevel,
        mode: initial.mode,
        location: initial.location,
        monthlyFee: String(initial.monthlyFee),
        daysPerWeek: String(initial.daysPerWeek),
        description: initial.description,
        bannerImage: initial.bannerImage,
      });
    else setValues(initialValues);
  }, [initial]);
  function update(key: keyof typeof initialValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading) {
      toast.error("Please wait for the image upload to finish.");
      return;
    }
    if (values.title.trim().length < 6) {
      toast.error("Add a descriptive tuition title (at least 6 characters).");
      return;
    }
    if (values.mode === "Offline" && !values.location.trim()) {
      toast.error("Add a location for offline tuition.");
      return;
    }
    const fee = Number(values.monthlyFee);
    if (!Number.isFinite(fee) || fee < 500 || fee > 500000) {
      toast.error("Enter a valid monthly fee (৳500–৳500,000).");
      return;
    }
    if (values.description.trim().length < 30) {
      toast.error("Description should be at least 30 characters.");
      return;
    }
    if (!values.bannerImage) {
      toast.error("Please upload a tuition banner image before submitting.");
      return;
    }
    await onSubmit(values);
  }
  return (
    <form className="dashboard-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-control-wrap" style={{ gridColumn: "1 / -1" }}>
          <label>Tuition title</label>
          <input
            className="field-control"
            value={values.title}
            onChange={(event) => update("title", event.target.value)}
            required
            minLength={6}
            maxLength={180}
            placeholder="e.g. HSC Higher Mathematics — Concept to Mastery"
          />
        </div>
        <div className="form-control-wrap">
          <label>Subject</label>
          <select
            className="field-control"
            value={values.subject}
            onChange={(event) => update("subject", event.target.value)}
          >
            {[
              "Mathematics",
              "Physics",
              "Chemistry",
              "Biology",
              "English",
              "Programming",
              "ICT",
              "Accounting",
              "Economics",
              "Other",
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <div className="form-control-wrap">
          <label>Class level</label>
          <select
            className="field-control"
            value={values.classLevel}
            onChange={(event) => update("classLevel", event.target.value)}
          >
            {[
              "Class 1–5",
              "Class 6–8",
              "Class 9–10",
              "HSC (Class 11–12)",
              "Admission Test",
              "University / Beginner",
              "IELTS / Adult Learner",
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <div className="form-control-wrap">
          <label>Learning mode</label>
          <select
            className="field-control"
            value={values.mode}
            onChange={(event) => update("mode", event.target.value)}
          >
            <option>Online</option>
            <option>Offline</option>
          </select>
        </div>
        <div className="form-control-wrap">
          <label>Location / meeting platform</label>
          <input
            className="field-control"
            value={values.location}
            onChange={(event) => update("location", event.target.value)}
            required={values.mode === "Offline"}
            placeholder={
              values.mode === "Offline"
                ? "e.g. Dhanmondi, Dhaka"
                : "e.g. Online · Google Meet"
            }
          />
        </div>
        <div className="form-control-wrap">
          <label>Monthly fee (BDT ৳)</label>
          <input
            className="field-control"
            type="number"
            min="500"
            max="500000"
            value={values.monthlyFee}
            onChange={(event) => update("monthlyFee", event.target.value)}
            required
            placeholder="4500"
          />
        </div>
        <div className="form-control-wrap">
          <label>Days per week</label>
          <select
            className="field-control"
            value={values.daysPerWeek}
            onChange={(event) => update("daysPerWeek", event.target.value)}
          >
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <option key={day} value={day}>
                {day} days
              </option>
            ))}
          </select>
        </div>
        <div className="form-control-wrap" style={{ gridColumn: "1 / -1" }}>
          <label>About this tuition</label>
          <textarea
            className="form-textarea"
            minLength={30}
            maxLength={3000}
            required
            value={values.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder="Describe the topics, teaching approach, expected outcomes and who this tuition is for…"
          />
        </div>
      </div>
      <UploadField
        value={values.bannerImage}
        onChange={(value) => update("bannerImage", value)}
        label="Tuition banner image · required"
        onUploadingChange={setUploading}
      />
      <div className="form-footer">
        {onCancel && (
          <button
            type="button"
            className="button button-outline"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="button button-dark"
          disabled={busy || uploading}
        >
          {busy ? (
            <>
              <LoaderCircle size={15} className="spin" /> Saving…
            </>
          ) : uploading ? (
            <>
              <LoaderCircle size={15} className="spin" /> Uploading image…
            </>
          ) : (
            <>
              {submitLabel} <ArrowUpRight size={15} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
