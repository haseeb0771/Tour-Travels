const mongoose = require("mongoose");
const { encrypt } = require("../utils/encrypt");

const paymentMethodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    enabled: { type: Boolean, default: false },
    description: { type: String, default: "" },
    instructions: { type: String, default: "" },
  },
  { _id: false }
);

const socialAccountSchema = new mongoose.Schema(
  {
    platform: { type: String, enum: ["facebook", "instagram", "tiktok", "whatsapp"], required: true },
    enabled: { type: Boolean, default: false },
    pageId: { type: String, default: "" },
    accountId: { type: String, default: "" },
    phoneNumberId: { type: String, default: "" },
    clientKey: { type: String, default: "" },
    clientSecret: { type: String, default: "" },
    accessToken: { type: String, default: "" },
  },
  { _id: false }
);

const paymentConfigSchema = new mongoose.Schema(
  {
    isJazzCashActive: { type: Boolean, default: true },
    isEasyPaisaActive: { type: Boolean, default: true },
    isStripeActive: { type: Boolean, default: false },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    companyName: { type: String, default: "Travel Pakistan" },
    logo: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    instagram: { type: String, default: "" },
    facebook: { type: String, default: "" },
    tiktok: { type: String, default: "" },
    paymentMethods: { type: [paymentMethodSchema], default: [] },
    paymentConfig: { type: paymentConfigSchema, default: () => ({}) },
    socialAccounts: { type: [socialAccountSchema], default: [] },
  },
  { timestamps: true }
);

settingsSchema.pre("save", function (next) {
  if (this.socialAccounts) {
    this.socialAccounts.forEach((acc) => {
      if (acc.accessToken && !acc.accessToken.includes(":")) {
        acc.accessToken = encrypt(acc.accessToken);
      }
      if (acc.clientSecret && !acc.clientSecret.includes(":")) {
        acc.clientSecret = encrypt(acc.clientSecret);
      }
    });
  }
  next();
});

module.exports = mongoose.model("Settings", settingsSchema);
