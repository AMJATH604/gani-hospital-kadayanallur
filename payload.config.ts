import path from "path";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import sharp from "sharp";

// Collections
import { Users } from "@/collections/Users";
import { Media } from "@/collections/Media";
import { Doctors } from "@/collections/Doctors";
import { Departments } from "@/collections/Departments";
import { Services } from "@/collections/Services";
import { Appointments } from "@/collections/Appointments";
import { Testimonials } from "@/collections/Testimonials";
import { Gallery } from "@/collections/Gallery";
import { BlogPosts } from "@/collections/BlogPosts";
import { ContactMessages } from "@/collections/ContactMessages";

// Globals
import { SiteSettings } from "@/globals/SiteSettings";
import { Navigation } from "@/globals/Navigation";
import { AboutPage } from "@/globals/AboutPage";
import { HomePage } from "@/globals/HomePage";

const cleanEnv = (v?: string) => (v || "").trim().replace(/^["']|["']$/g, "");

const databaseUri = cleanEnv(process.env.DATABASE_URI) || "file:./gani-hospital.db";
const isPostgres =
  databaseUri.startsWith("postgres://") || databaseUri.startsWith("postgresql://");
const isLocalPostgres =
  databaseUri.includes("localhost") || databaseUri.includes("127.0.0.1");

// Supabase Storage (S3-compatible) / generic S3 configuration for production (Vercel)
const s3Bucket = cleanEnv(process.env.S3_BUCKET || process.env.SUPABASE_STORAGE_BUCKET);
const s3Endpoint = cleanEnv(process.env.S3_ENDPOINT || process.env.SUPABASE_S3_ENDPOINT);
const s3Region =
  cleanEnv(process.env.S3_REGION || process.env.SUPABASE_S3_REGION) || "ap-south-1";
const s3AccessKey = cleanEnv(
  process.env.S3_ACCESS_KEY_ID || process.env.SUPABASE_S3_ACCESS_KEY_ID
);
const s3SecretKey = cleanEnv(
  process.env.S3_SECRET_ACCESS_KEY || process.env.SUPABASE_S3_SECRET_ACCESS_KEY
);

const hasS3Storage = Boolean(s3Bucket && s3Endpoint && s3AccessKey && s3SecretKey);
const supabasePublicBaseUrl =
  cleanEnv(process.env.S3_PUBLIC_URL) ||
  (hasS3Storage && s3Endpoint.includes(".storage.supabase.co/storage/v1/s3")
    ? `${s3Endpoint.replace(".storage.supabase.co/storage/v1/s3", ".supabase.co/storage/v1/object/public")}/${s3Bucket}`
    : "");

function getDatabaseAdapter() {
  if (isPostgres) {
    return postgresAdapter({
      pool: {
        connectionString: databaseUri,
        max: 3,
        idleTimeoutMillis: 10000,
        connectionTimeoutMillis: 10000,
        ssl: isLocalPostgres ? false : { rejectUnauthorized: false },
      },
    });
  }

  return sqliteAdapter({
    client: {
      url: databaseUri,
    },
  });
}

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: " — Gani Hospital Admin",
      icons: [{ url: "/favicon.ico" }],
    },
    components: {
      graphics: {
        Logo: "@/components/admin/AdminLogo",
        Icon: "@/components/admin/AdminIcon",
      },
      beforeDashboard: ["@/components/admin/DashboardBanner"],
    },
  },

  collections: [
    Users,
    Media,
    Doctors,
    Departments,
    Services,
    Appointments,
    Testimonials,
    Gallery,
    BlogPosts,
    ContactMessages,
  ],

  globals: [SiteSettings, Navigation, AboutPage, HomePage],

  plugins: [
    s3Storage({
      enabled: hasS3Storage,
      collections: {
        media: supabasePublicBaseUrl
          ? {
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) => {
                const key = prefix ? `${prefix}/${filename}` : filename;
                return `${supabasePublicBaseUrl}/${encodeURI(key)}`;
              },
            }
          : true,
      },
      bucket: s3Bucket,
      config: {
        endpoint: s3Endpoint,
        region: s3Region,
        forcePathStyle: true,
        credentials: {
          accessKeyId: s3AccessKey,
          secretAccessKey: s3SecretKey,
        },
      },
    }),
  ],

  editor: lexicalEditor(),

  secret: process.env.PAYLOAD_SECRET || "gani-hospital-dev-secret-change-in-production",

  typescript: {
    outputFile: path.resolve(__dirname, "payload-types.ts"),
  },

  db: getDatabaseAdapter(),

  sharp,
});
