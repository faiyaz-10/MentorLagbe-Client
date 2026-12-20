"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Upload, X } from "lucide-react";
import { API_URL } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function uploadWithProgress(
  file: File,
  token: string,
  onProgress: (pct: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/api/uploads/image`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable)
        onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      let payload: { data?: { url?: string }; message?: string } = {};
      try {
        payload = JSON.parse(xhr.responseText || "{}");
      } catch {
        /* ignore invalid JSON */
      }
      if (xhr.status >= 200 && xhr.status < 300 && payload.data?.url) {
        onProgress(100);
        resolve(payload.data.url);
      } else {
        reject(
          new Error(
            payload.message || "Image upload failed. Please try again.",
          ),
        );
      }
    };
    xhr.onerror = () =>
      reject(new Error("Network error while uploading image."));
    xhr.ontimeout = () =>
      reject(new Error("Image upload timed out. Please try again."));
    xhr.timeout = 35000;
    const form = new FormData();
    form.append("image", file);
    xhr.send(form);
  });
}

export function UploadField({
  value,
  onChange,
  label = "Cover image",
  hint = "JPG, PNG, WEBP or GIF · 8MB max",
  onUploadingChange,
  allowUrlFallback = false,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  hint?: string;
  onUploadingChange?: (uploading: boolean) => void;
  allowUrlFallback?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  async function uploadFile(file?: File) {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    setUploadError("");
    if (!allowedTypes.includes(file.type)) {
      const msg = "Please choose a JPG, PNG, WEBP, or GIF image.";
      setUploadError(msg);
      return toast.error(msg);
    }
    if (file.size > 8 * 1024 * 1024) {
      const msg = "Image must be smaller than 8MB.";
      setUploadError(msg);
      return toast.error(msg);
    }
    setUploading(true);
    setProgress(0);
    onUploadingChange?.(true);
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;
      if (!token)
        throw new Error("Your session is not ready. Please sign in again.");
      const uploadedUrl = await uploadWithProgress(file, token, setProgress);
      onChange(uploadedUrl);
      toast.success("Image uploaded successfully.");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Upload failed.";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      setProgress(0);
      onUploadingChange?.(false);
    }
  }
  return (
    <div className="upload-field">
      <label>{label}</label>
      {value ? (
        <div className="upload-preview">
          <img src={value} alt="Selected cover" />
          <div>
            <strong>Image ready</strong>
            <small>Your image is set and ready to save.</small>
            <button
              type="button"
              onClick={() => {
                onChange("");
                setUploadError("");
              }}
            >
              <X size={14} /> Remove image
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="upload-dropzone"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          <span className="upload-drop-icon">
            {uploading ? (
              <LoaderCircle className="spin" size={22} />
            ) : (
              <ImagePlus size={22} />
            )}
          </span>
          <strong>
            {uploading
              ? `Uploading image… ${progress > 0 ? `${progress}%` : ""}`
              : "Click to upload an image"}
          </strong>
          {uploading && (
            <span
              className="upload-progress-track"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span
                className="upload-progress-bar"
                style={{ width: `${Math.max(8, progress)}%` }}
              />
            </span>
          )}
          <small>{hint}</small>
          <span className="upload-choose">
            <Upload size={14} /> Choose file
          </span>
        </button>
      )}
      {uploadError && (
        <p className="form-error" style={{ marginTop: 8 }}>
          {uploadError}
        </p>
      )}
      {allowUrlFallback && (
        <div className="form-control-wrap" style={{ marginTop: 10 }}>
          <label style={{ fontWeight: 600 }}>Or paste an image URL</label>
          <input
            className="field-control"
            type="url"
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
              setUploadError("");
            }}
            placeholder="https://example.com/your-photo.jpg"
          />
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={(event) => uploadFile(event.target.files?.[0])}
      />
    </div>
  );
}
