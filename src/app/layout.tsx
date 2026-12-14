import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";
import "@/styles/globals.css";

export const metadata = {
  title: "Max Wiseman",
  description:
    "Computer Engineering student at UT Knoxville building applications, rocket operations software, and hardware-in-the-loop testing tools. Seeking software engineering internships.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          {process.env.VERCEL === "1" && <Analytics />}
        </ThemeProvider>
      </body>
    </html>
  );
}
