import { CollectionConfig } from "payload";

export const BlogPosts: CollectionConfig = {
  slug: "blog-posts",
  labels: {
    singular: "Blog Post",
    plural: "Blog Posts",
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "category", "status", "publishedDate"],
    group: "Content",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      label: "Title (English)",
    },
    {
      name: "titleTa",
      type: "text",
      label: "Title (Tamil)",
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      label: "URL Slug",
      admin: { position: "sidebar" },
    },
    {
      name: "featuredImage",
      type: "upload",
      relationTo: "media",
      label: "Featured Image",
    },
    {
      name: "excerpt",
      type: "textarea",
      label: "Excerpt",
      admin: { description: "Brief summary (2-3 sentences) for cards" },
    },
    {
      name: "content",
      type: "richText",
      required: true,
      label: "Content (English)",
    },
    {
      name: "contentTa",
      type: "richText",
      label: "Content (Tamil)",
    },
    {
      name: "category",
      type: "select",
      label: "Category",
      options: [
        { label: "🤰 Pregnancy Tips", value: "pregnancy-tips" },
        { label: "👶 Child Health", value: "child-health" },
        { label: "🥗 Nutrition", value: "nutrition" },
        { label: "🏥 Hospital News", value: "hospital-news" },
        { label: "💊 General Health", value: "general-health" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "author",
      type: "relationship",
      relationTo: "users",
      label: "Author",
      admin: { position: "sidebar" },
    },
    {
      name: "tags",
      type: "array",
      label: "Tags",
      fields: [
        {
          name: "tag",
          type: "text",
          required: true,
        },
      ],
    },
    {
      name: "publishedDate",
      type: "date",
      label: "Published Date",
      admin: { position: "sidebar" },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      label: "Status",
      options: [
        { label: "📝 Draft", value: "draft" },
        { label: "✅ Published", value: "published" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "seo",
      type: "group",
      label: "SEO",
      fields: [
        {
          name: "metaTitle",
          type: "text",
          label: "Meta Title",
        },
        {
          name: "metaDescription",
          type: "textarea",
          label: "Meta Description",
        },
      ],
    },
  ],
};
