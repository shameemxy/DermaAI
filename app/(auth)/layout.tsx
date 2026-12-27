import AppDataProvider from "@/components/AppData";
import Toaster from "@/components/Toast";

export default function SignedInLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppDataProvider>
      {children}
      <Toaster />
    </AppDataProvider>
  );
}
