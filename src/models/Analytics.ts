
import mongoose, { Schema, Model } from "mongoose";

const AnalyticsSchema = new Schema(
  {
    eventType: {
      type: String,
      enum: ["page_view", "amazon_click"],
      required: true,
    },
    path: {
      type: String,
      required: true,
      trim: true,
    },
    productSlug: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

// Helps retrieve analytics efficiently.
AnalyticsSchema.index({ eventType: 1, createdAt: -1 });
AnalyticsSchema.index({ path: 1, eventType: 1 });

const Analytics: Model<any> =
  mongoose.models.Analytics ||
  mongoose.model("Analytics", AnalyticsSchema);

export default Analytics;
