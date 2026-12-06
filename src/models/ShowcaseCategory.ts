import mongoose, { Schema, Model } from "mongoose";

const ShowcaseCategorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const ShowcaseCategory: Model<any> =
  mongoose.models.ShowcaseCategory ||
  mongoose.model("ShowcaseCategory", ShowcaseCategorySchema);

export default ShowcaseCategory;