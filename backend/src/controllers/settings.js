const asyncHandler = require("../middlewares/asyncHandler");
const Settings = require("../models/Settings");
const cache = require("../utils/cache");
const { decrypt } = require("../utils/encrypt");

exports.getSettings = asyncHandler(async (_req, res) => {
  const cached = cache.get("settings");
  if (cached) return res.json({ success: true, settings: cached });

  let settings = await Settings.findOne().lean();
  if (!settings) {
    settings = await Settings.create({});
    settings = settings.toObject();
  }
  if (settings.socialAccounts) {
    settings.socialAccounts = settings.socialAccounts.map((acc) => ({
      ...acc,
      pageId: (acc.pageId || "").trim(),
      accountId: (acc.accountId || "").trim(),
      phoneNumberId: (acc.phoneNumberId || "").trim(),
      accessToken: decrypt(acc.accessToken).trim(),
      clientSecret: decrypt(acc.clientSecret).trim(),
    }));
  }
  cache.set("settings", settings, 600);
  res.json({ success: true, settings });
});

exports.updateSettings = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.socialAccounts) {
    body.socialAccounts = body.socialAccounts.map((acc) => ({
      ...acc,
      pageId: (acc.pageId || "").trim(),
      accountId: (acc.accountId || "").trim(),
      phoneNumberId: (acc.phoneNumberId || "").trim(),
      clientKey: (acc.clientKey || "").trim(),
      accessToken: (acc.accessToken || "").trim(),
      clientSecret: (acc.clientSecret || "").trim(),
    }));
  }
  let settings = await Settings.findOne();
  if (!settings) {
    settings = new Settings({});
  }
  Object.assign(settings, body);
  await settings.save();
  const doc = settings.toObject();
  if (doc.socialAccounts) {
    doc.socialAccounts = doc.socialAccounts.map((acc) => ({
      ...acc,
      pageId: (acc.pageId || "").trim(),
      accountId: (acc.accountId || "").trim(),
      phoneNumberId: (acc.phoneNumberId || "").trim(),
      accessToken: decrypt(acc.accessToken).trim(),
      clientSecret: decrypt(acc.clientSecret).trim(),
    }));
  }
  cache.del("settings");
  res.json({ success: true, settings: doc });
});
