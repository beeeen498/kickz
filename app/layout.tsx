import type { Metadata } from "next";
import "@/styles/main.scss";
import CartDrawer from "@/components/shared/CartDrawer/CartDrawer";
import Footer from "@/components/shared/Footer/Footer";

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
        <Footer />
        <CartDrawer />
      </body>
    </html>
  );
}
