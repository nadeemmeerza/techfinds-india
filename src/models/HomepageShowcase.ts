
import mongoose, { Schema, Model } from "mongoose";

interface IHomepageShowcase {
  category: string;
  image: string;
}

const HomepageShowcaseSchema = new Schema<IHomepageShowcase>(
  {
    category: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    image: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: false,
  }
);

const HomepageShowcase: Model<IHomepageShowcase> =
  mongoose.models.HomepageShowcase ||
  mongoose.model<IHomepageShowcase>(
    "HomepageShowcase",
    HomepageShowcaseSchema
  );

export default HomepageShowcase;
