import React from "react";

export default function HmsRootDocument({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500&family=Playfair+Display:wght@700;800&display=swap"
        />
      </head>
      <body className="min-h-full bg-[#F8FAFC] text-slate-900 font-body">
        {children}
      </body>
    </html>
  );
}
