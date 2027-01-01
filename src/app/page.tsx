import type { Metadata } from "next";
import Front from "@/components/front/Front";

const title = "Tour It | Golf Trips, Arranged for Your Group";
const description = "Golf trips, arranged for your group. Tell us who's coming, choose from trips selected for you, and compare offers from golf travel specialists.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Tour It", type: "website", images: [{ url: "/og-image.png", width: 780, height: 370, alt: "Tour It" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
};

// The iPhone app loads this same address, and opens on courses instead. This
// runs before anything paints, so nobody in the app sees a flash of this page.
const APP = `try{if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()){document.documentElement.style.visibility="hidden";location.replace("/scout"+location.search)}}catch(e){}`;

export default function Page() {
  return <>
    <script dangerouslySetInnerHTML={{ __html: APP }} />
    <Front />
  </>;
}
