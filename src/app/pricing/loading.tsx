import { SkeletonBlock } from "@/components/skeleton";

export default function PricingLoading() {
  return <>
    <section className="page-hero"><div className="page-hero-inner">
      <SkeletonBlock style={{ width: 170, height: 10, marginBottom: 16 }} />
      <SkeletonBlock style={{ width: "min(480px, 80%)", height: 44, borderRadius: 14, marginBottom: 14 }} />
      <SkeletonBlock style={{ width: "min(600px, 90%)", height: 11 }} />
    </div></section>
    <section className="pricing-section"><div className="container">
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 32 }}><SkeletonBlock style={{ width: 240, height: 44, borderRadius: 99 }} /></div>
      <div className="pricing-grid">
        <SkeletonBlock style={{ height: 430, borderRadius: 22 }} />
        <SkeletonBlock style={{ height: 430, borderRadius: 22 }} />
      </div>
    </div></section>
  </>;
}
