import type { Metadata } from "next";
import "@/styles/main.scss";
import CartDrawer from "@/components/shared/CartDrawer/CartDrawer";

export const metadata: Metadata = {
  title: "Kickz",
  description: "Shoes store",
  icons: {
    icon: "/images/icon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}
