import mongoose, { Schema, Model } from "mongoose";

// SEO information for search engines.
const GuideSeoSchema = new Schema(
  {
    metaTitle: {
      type: String,
      trim: true,
      maxlength: 70,
      default: "",
    },
    metaDescription: {
      type: String,
      trim: true,
      maxlength: 170,
      default: "",
    },
  },
  { _id: false },
);

// Hero image displayed at the top of the guide.
const CoverImageSchema = new Schema(
  {
    url: { type: String, trim: true, default: "" },
    altText: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },
    photographer: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },
    photographerUrl: {
      type: String,
      trim: true,
      default: "",
    },
    photoUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

// Image displayed on guide listing cards.
const CardImageSchema = new Schema(
  {
    url: { type: String, trim: true, default: "" },
    altText: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },
    photographer: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },
    photographerUrl: {
      type: String,
      trim: true,
      default: "",
    },
    photoUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

const GuideSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    readTime: {
      type: String,
      default: 5,
      min: 1,
    },

    coverImage: {
      type: CoverImageSchema,
      default: () => ({}),
    },
    cardImage: {
      type: CardImageSchema,
      default: () => ({}),
    },

    content: {
      type: String,
      required: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    icon: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    seo: {
      type: GuideSeoSchema,
      default: () => ({}),
    },
  },
  { timestamps: true },
);

const Guide: Model<any> =
  mongoose.models.Guide || mongoose.model("Guide", GuideSchema);

export default Guide;
