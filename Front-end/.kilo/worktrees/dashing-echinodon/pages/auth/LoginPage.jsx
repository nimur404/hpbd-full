import LoginLeftSide from "@/components/auth/LoginLeftSide";
import LoginRightSide from "@/components/auth/LoginRightSide";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="grid min-h-screen lg:grid-cols-2">
        <LoginLeftSide />
        <LoginRightSide />
      </div>
    </main>
  );
}