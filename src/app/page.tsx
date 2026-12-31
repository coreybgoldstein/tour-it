import type { Metadata } from "next";
import Front from "@/components/front/Front";

const title = "Tour It | Plan a Golf Trip With Your Group";
const description = "Tell us who's coming and where from. Get three golf trips with ballpark prices, let the group vote, then see what golf travel companies would charge. Free, no login.";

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
