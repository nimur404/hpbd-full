import EmergencyChat from "@/components/common/EmergencyChat";
import Footer from "@/components/common/Footer";
import Header from "@/components/common/Header";



export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
    >
      <body className="min-h-full flex flex-col relative">
        <Header />
        {children}
        <EmergencyChat />
        <Footer />
      </body>
    </html>
  );
}
