import mongoose, { Schema, Model } from "mongoose";

// Product technical specifications.
const ProductSpecificationSchema = new Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
    },
    value: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

// Hero image displayed at the top of the product review.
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

// Image displayed on product listing cards.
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

// SEO information for search engines.
const ProductSeoSchema = new Schema(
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

const ProductSchema = new Schema(
  {
    name: {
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
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },

    coverImage: {
      type: CoverImageSchema,
      default: () => ({}),
    },
    cardImage: {
      type: CardImageSchema,
      default: () => ({}),
    },

    specifications: {
      type: [ProductSpecificationSchema],
      default: [],
    },
    pros: {
      type: [String],
      default: [],
    },
    cons: {
      type: [String],
      default: [],
    },
    bestFor: {
      type: [String],
      default: [],
    },
    notSuitableFor: {
      type: [String],
      default: [],
    },
    verdict: {
      type: String,
      trim: true,
      default: "",
    },
    reviewContent: {
      type: String,
      default: "",
    },
    asin: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    amazonUrl: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    lastVerifiedAt: {
      type: Date,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    seo: {
      type: ProductSeoSchema,
      default: () => ({}),
    },
  },
  { timestamps: true },
);

const Product: Model<any> =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);

export default Product;
