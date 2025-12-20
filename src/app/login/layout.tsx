import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login | Business Management System",
  description: "Secure login to your business management system. Streamline operations with integrated ERP, inventory management, production tracking, and sales automation tools. Built by Chacha Technologies.",
  keywords: [
    "Chacha Technologies",
    "software development company",
    "business management software",
    "ERP systems",
    "inventory management",
    "production management system",
    "animal feed management",
    "business automation software",
    "enterprise software solutions",
    "custom software development",
    "cloud-based management systems",
    "African tech company",
    "business intelligence software",
    "workflow automation",
    "supply chain management"
  ],
  authors: [{ name: "Chacha Technologies", url: "https://chach-a.com" }],
  creator: "Chacha Technologies",
  publisher: "Chacha Technologies",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://chach-a.com/login",
    siteName: "Business Management System",
    title: "Business Management & ERP System",
    description: "Comprehensive management platform for production tracking, inventory control, employee management, and sales automation. Streamline your business operations efficiently.",
    images: [
      {
        url: "https://www.chach-a.com/logoMark.svg",
        width: 1200,
        height: 630,
        alt: "Business Management System Dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Business Management & ERP System",
    description: "Streamline your operations with integrated production management, inventory tracking, and business automation tools.",
    images: ["https://www.chach-a.com/logoMark.svg"],
  },
  alternates: {
    canonical: "https://feeds.chach-a.com/login",
  },
  category: "Technology",
  other: {
    "company-name": "Chacha Technologies",
    "industry": "Software Development & Technology Solutions",
    "service-area": "Africa, International",
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* JSON-LD Structured Data for Organization */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Chacha Technologies",
            url: "https://chach-a.com",
            logo: "https://www.chach-a.com/logoMark.svg",
            description: "Software development company specializing in business management solutions, ERP systems, and enterprise software.",
            address: {
              "@type": "PostalAddress",
              addressCountry: "Africa",
            },
            sameAs: [
              "https://www.linkedin.com/company/chacha-technologies",
              "https://twitter.com/ChachaTech",
              "https://facebook.com/ChachaTechnologies",
            ],
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "Customer Service",
              availableLanguage: ["English"],
            },
            foundingDate: "2020",
            serviceType: [
              "Software Development",
              "Business Management Systems",
              "ERP Solutions",
              "Inventory Management",
              "Production Management",
              "Custom Software Development",
              "Cloud Solutions",
              "Business Automation"
            ],
          }),
        }}
      />

      {/* JSON-LD Structured Data for Software Application */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Business Management System",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web-based",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            provider: {
              "@type": "Organization",
              name: "Chacha Technologies",
              url: "https://chach-a.com",
            },
            description: "Comprehensive business management platform for production tracking, inventory management, employee management, and sales automation. Built for efficiency and scalability.",
            featureList: [
              "Production Management",
              "Inventory Tracking",
              "Employee Management",
              "Sales & Analytics",
              "Automated Reporting",
              "Real-time Dashboard"
            ],
          }),
        }}
      />

      {/* JSON-LD Structured Data for WebPage */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Login - Business Management System",
            description: "Secure login portal for business management system. Access your dashboard, track production, manage inventory, and streamline operations.",
            url: "https://feeds.chach-a.com/login",
            provider: {
              "@type": "Organization",
              name: "Chacha Technologies",
            },
            inLanguage: "en-US",
          }),
        }}
      />
      {children}
    </>
  );
}
