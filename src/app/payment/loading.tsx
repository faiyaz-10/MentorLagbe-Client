import { SkeletonBlock } from "@/components/skeleton";

export default function PaymentLoading() {
  return (
    <section className="status-page">
      <div
        style={{
          width: "min(520px, 100%)",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        <SkeletonBlock style={{ width: 92, height: 92, borderRadius: 30 }} />
        <SkeletonBlock style={{ width: 150, height: 10 }} />
        <SkeletonBlock style={{ width: "70%", height: 30, borderRadius: 12 }} />
        <SkeletonBlock style={{ width: "85%", height: 11 }} />
        <SkeletonBlock
          style={{ width: 190, height: 46, borderRadius: 999, marginTop: 8 }}
        />
      </div>
    </section>
  );
}
