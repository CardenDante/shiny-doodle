import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login | ERP systems",
  description: "Access your ERP system. We provide innovative software solutions for business automation, animal feed production management, inventory systems, and enterprise resource planning. Trusted by businesses across Africa.",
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
    siteName: "Chacha Technologies",
    title: "Chacha Technologies - Innovative Business Software Solutions",
    description: "Transform your business with Chacha Technologies' cutting-edge management systems. We specialize in ERP, inventory management, production tracking, and custom enterprise solutions designed for modern businesses.",
    images: [
      {
        url: "https://www.chach-a.com/logoMark.svg",
        width: 1200,
        height: 630,
        alt: "Chacha Technologies - Business Management Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Chacha Technologies - Leading Software Solutions Provider",
    description: "Innovative business management software and enterprise solutions. Streamline operations with our production management, inventory systems, and automation tools.",
    images: ["https://www.chach-a.com/logoMark.svg"],
    creator: "@ChachaTech",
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
            description: "Leading software development company providing innovative business management solutions, ERP systems, inventory management, and custom enterprise software for businesses across Africa and beyond.",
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
            name: "Chacha Technologies Management System",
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
            name: "Login - Chacha Technologies",
            description: "Secure login portal for Chacha Technologies management systems. Access your business dashboard, track production, manage inventory, and streamline operations.",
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
