const mongoose = require("mongoose");

const platformSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "global",
      trim: true,
    },
    supportEmail: {
      type: String,
      default: "support@corecraft.example",
      trim: true,
      maxlength: [160, "Support email cannot exceed 160 characters."],
    },
    contactPhone: {
      type: String,
      default: "+1 (415) 555-0194",
      trim: true,
      maxlength: [60, "Contact phone cannot exceed 60 characters."],
    },
    contactHours: {
      type: String,
      default: "Monday – Friday, 9:00 AM – 5:30 PM PT",
      trim: true,
      maxlength: [120, "Contact hours cannot exceed 120 characters."],
    },
    address: {
      type: String,
      default: "420 Evergreen Commons, Suite 300\nPortland, OR 97205, United States",
      trim: true,
      maxlength: [400, "Address cannot exceed 400 characters."],
    },
    responseTimeNote: {
      type: String,
      default:
        "We respond to learner inquiries within one business day and instructor partnership notes within 48 hours.",
      trim: true,
      maxlength: [300, "Response time note cannot exceed 300 characters."],
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("PlatformSetting", platformSettingSchema);
