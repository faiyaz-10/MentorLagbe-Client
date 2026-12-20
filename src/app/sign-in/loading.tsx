import { SkeletonBlock } from "@/components/skeleton";

export default function SignInLoading() {
  return <section className="auth-page"><div className="auth-shell" aria-hidden="true">
    <div className="auth-visual"><SkeletonBlock style={{ height: 260, borderRadius: 20, opacity: .25 }} /></div>
    <div className="auth-form-panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <SkeletonBlock style={{ width: 90, height: 9 }} />
      <SkeletonBlock style={{ width: "65%", height: 30, borderRadius: 12 }} />
      <SkeletonBlock style={{ width: "88%", height: 10 }} />
      <SkeletonBlock style={{ height: 46, borderRadius: 12, marginTop: 10 }} />
      <SkeletonBlock style={{ height: 46, borderRadius: 12 }} />
      <SkeletonBlock style={{ height: 48, borderRadius: 999, marginTop: 6 }} />
    </div>
  </div></section>;
}
