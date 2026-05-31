import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppNav from "@/components/AppNav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <AppNav user={session.user} />
      <main className="flex-1 p-4 md:p-6">{children}</main>
    </div>
  );
}
