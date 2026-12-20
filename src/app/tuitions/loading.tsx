import { SkeletonCards, SkeletonBlock } from "@/components/skeleton";

export default function BrowseLoading() {
  return (
    <>
      <section className="page-hero">
        <div className="page-hero-inner">
          <SkeletonBlock style={{ width: 180, height: 10, marginBottom: 16 }} />
          <SkeletonBlock
            style={{
              width: "min(520px, 82%)",
              height: 44,
              borderRadius: 14,
              marginBottom: 14,
            }}
          />
          <SkeletonBlock style={{ width: "min(640px, 92%)", height: 11 }} />
        </div>
      </section>
      <section className="browse-main">
        <div className="container-wide">
          <div className="browse-toolbar">
            <SkeletonBlock style={{ height: 46, borderRadius: 11 }} />
            <SkeletonBlock style={{ height: 46, borderRadius: 11 }} />
            <SkeletonBlock style={{ height: 46, borderRadius: 11 }} />
            <SkeletonBlock style={{ height: 46, borderRadius: 11 }} />
          </div>
          <SkeletonCards count={6} />
        </div>
      </section>
    </>
  );
}
