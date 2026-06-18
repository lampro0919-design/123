import DDayManager from "@/components/DDayManager";

export default function DDayPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-6 pb-24 md:pb-6">
      <h1 className="text-xl font-bold text-gray-900 mb-6">🎯 D-day</h1>
      <DDayManager />
    </div>
  );
}
