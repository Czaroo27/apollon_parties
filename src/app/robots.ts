import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/events",
          "/about",
          "/contact",
          "/vip",
          "/login",
          "/register",
          "/terms",
          "/privacy",
        ],
        disallow: ["/dashboard/*", "/admin/*", "/api/*", "/loges/*"],
      },
      {
        userAgent: "Googlebot",
        allow: [
          "/",
          "/events",
          "/about",
          "/contact",
          "/vip",
          "/terms",
          "/privacy",
        ],
        disallow: [
          "/dashboard/*",
          "/admin/*",
          "/api/*",
          "/loges/*",
          "/login",
          "/register",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
