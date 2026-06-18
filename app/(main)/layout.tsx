import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import UserSwitcher from "@/components/UserSwitcher";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {/* 모바일 상단 유저 스위처 */}
      <div className="md:hidden flex items-center px-4 pt-3 pb-1">
        <UserSwitcher />
      </div>
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <BottomNav />
    </>
  );
}
