import { SkeletonBlock, SkeletonCards } from "@/components/skeleton";

export default function HowItWorksLoading() {
  return <>
    <section className="page-hero"><div className="page-hero-inner">
      <SkeletonBlock style={{ width: 170, height: 10, marginBottom: 16 }} />
      <SkeletonBlock style={{ width: "min(460px, 78%)", height: 44, borderRadius: 14, marginBottom: 14 }} />
      <SkeletonBlock style={{ width: "min(620px, 90%)", height: 11 }} />
    </div></section>
    <section className="how-page"><div className="container-wide"><SkeletonCards count={2} columnsClass="how-grid" /></div></section>
  </>;
}
