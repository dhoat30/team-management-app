import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata = {
  title: "Orchard OS",
  description: "Field service management for orchard contractors.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-NZ">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
