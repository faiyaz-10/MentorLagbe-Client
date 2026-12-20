import { SkeletonBlock } from "@/components/skeleton";

export default function TuitionDetailLoading() {
  return (
    <section className="detail-page">
      <div className="container-wide">
        <SkeletonBlock style={{ width: 190, height: 10, marginBottom: 22 }} />
        <div className="detail-layout">
          <div className="detail-main">
            <SkeletonBlock
              style={{ height: 340, borderRadius: 20, marginBottom: 22 }}
            />
            <SkeletonBlock
              style={{
                width: "55%",
                height: 26,
                borderRadius: 10,
                marginBottom: 14,
              }}
            />
            <SkeletonBlock style={{ height: 11, marginBottom: 9 }} />
            <SkeletonBlock
              style={{ height: 11, width: "88%", marginBottom: 9 }}
            />
            <SkeletonBlock
              style={{ height: 11, width: "72%", marginBottom: 26 }}
            />
            <SkeletonBlock style={{ height: 96, borderRadius: 16 }} />
          </div>
          <aside style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <SkeletonBlock
              style={{ height: 150, borderRadius: 18, marginBottom: 16 }}
            />
            <SkeletonBlock
              style={{ height: 96, borderRadius: 18, marginBottom: 16 }}
            />
            <SkeletonBlock style={{ height: 48, borderRadius: 99 }} />
          </aside>
        </div>
      </div>
    </section>
  );
}
