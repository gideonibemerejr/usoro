import { type Metadata } from "next";
import { Providers } from "@/app/providers";
import { Layout } from "@/components/Layout";

import "@/styles/tailwind.css";

import "@gideonjr/ui/theme.css";
import "@/styles/usoro.css";
export const metadata: Metadata = {
  title: "Usoro — Gideon Jr.",
  description:
    "Design engineering infrastructure for teams with an existing system and those starting fresh.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full bg-white dark:bg-slate-900">
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
      </body>
    </html>
  );
}
