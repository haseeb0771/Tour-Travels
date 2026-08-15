const asyncHandler = require("../middlewares/asyncHandler");
const AppError = require("../utils/AppError");
const Settings = require("../models/Settings");
const { decrypt } = require("../utils/encrypt");

function getDecryptedAccounts(settings) {
  return (settings.socialAccounts || []).map((acc) => {
    const obj = typeof acc.toObject === "function" ? acc.toObject() : acc;
    return {
      ...obj,
      pageId: (obj.pageId || "").trim(),
      accountId: (obj.accountId || "").trim(),
      phoneNumberId: (obj.phoneNumberId || "").trim(),
      clientKey: (obj.clientKey || "").trim(),
      accessToken: decrypt(obj.accessToken).trim(),
      clientSecret: decrypt(obj.clientSecret).trim(),
    };
  });
}

exports.testConnection = asyncHandler(async (req, res) => {
  const { platform } = req.body;
  const settings = await Settings.findOne();
  if (!settings) throw new AppError("No settings found", 404);

  const accounts = getDecryptedAccounts(settings);
  const account = accounts.find((a) => a.platform === platform);
  if (!account || !account.accessToken) {
    throw new AppError(`No credentials configured for ${platform}`, 400);
  }

  let connected = false;
  let message = "";

  try {
    switch (platform) {
      case "facebook": {
        const meRes = await fetch(
          `https://graph.facebook.com/v19.0/me?access_token=${account.accessToken}`
        );
        const meData = await meRes.json();
        if (!meRes.ok) {
          connected = false;
          message = meData.error?.message || "Invalid token";
          break;
        }
        const pagesRes = await fetch(
          `https://graph.facebook.com/v19.0/${meData.id}/accounts?access_token=${account.accessToken}`
        );
        const pagesData = await pagesRes.json();
        const hasPage = pagesData.data && pagesData.data.some((p) => p.id === account.pageId);
        if (hasPage) {
          connected = true;
          message = `Connected as ${meData.name} with page access`;
        } else if (pagesData.data && pagesData.data.length > 0) {
          connected = false;
          message = `Token is valid for user ${meData.name} but does not have access to page ID "${account.pageId}". Your pages: ${pagesData.data.map((p) => `${p.name} (${p.id})`).join(", ")}`;
        } else {
          connected = false;
          message = `Token is valid for user ${meData.name} but has no page access. Generate a Page Access Token via Graph API Explorer with pages_manage_posts permission.`;
        }
        break;
      }
      case "instagram": {
        const fbRes = await fetch(
          `https://graph.facebook.com/v19.0/me?access_token=${account.accessToken}`
        );
        const fbData = await fbRes.json();
        connected = fbRes.ok;
        message = connected ? `Connected as ${fbData.name || "Instagram/Facebook User"}` : fbData.error?.message || "Invalid token";
        break;
      }
      case "tiktok": {
        const ttRes = await fetch("https://open-api.tiktok.com/oauth/check/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ access_token: account.accessToken }),
        });
        connected = ttRes.ok;
        message = connected ? "TikTok connected" : "Invalid TikTok credentials";
        break;
      }
      case "whatsapp": {
        const waRes = await fetch(
          `https://graph.facebook.com/v19.0/${account.phoneNumberId || "me"}?access_token=${account.accessToken}`
        );
        connected = waRes.ok;
        message = connected ? "WhatsApp Business API connected" : "Invalid WhatsApp credentials";
        break;
      }
      default:
        throw new AppError("Unknown platform", 400);
    }
  } catch (err) {
    message = err.message;
  }

  res.json({ success: connected, platform, connected, message });
});

exports.publish = asyncHandler(async (req, res) => {
  const { caption, mediaUrl, platforms, scheduleAt } = req.body;
  if (!caption && !mediaUrl) throw new AppError("Caption or media URL is required", 400);
  if (!platforms || platforms.length === 0) throw new AppError("Select at least one platform", 400);

  const settings = await Settings.findOne();
  if (!settings) throw new AppError("No settings found", 404);

  const accounts = getDecryptedAccounts(settings);
  const results = {};

  const requests = platforms.map(async (platform) => {
    const account = accounts.find((a) => a.platform === platform && a.enabled);
    if (!account || !account.accessToken) {
      results[platform] = { success: false, message: "Not configured or disabled" };
      return;
    }

    try {
      switch (platform) {
        case "facebook": {
          const endpoint = mediaUrl
            ? `https://graph.facebook.com/v19.0/${account.pageId || "me"}/photos`
            : `https://graph.facebook.com/v19.0/${account.pageId || "me"}/feed`;
          const body = mediaUrl
            ? { url: mediaUrl, caption, access_token: account.accessToken }
            : { message: caption, access_token: account.accessToken };
          const fbRes = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          const fbData = await fbRes.json();
          results[platform] = { success: fbRes.ok, id: fbData.id, message: fbRes.ok ? "Posted" : fbData.error?.message };
          break;
        }
        case "instagram": {
          const containerRes = await fetch(
            `https://graph.facebook.com/v19.0/${account.accountId}/media`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                image_url: mediaUrl,
                caption,
                access_token: account.accessToken,
              }),
            }
          );
          const containerData = await containerRes.json();
          if (!containerRes.ok) {
            results[platform] = { success: false, message: containerData.error?.message };
            break;
          }
          const publishRes = await fetch(
            `https://graph.facebook.com/v19.0/${account.accountId}/media_publish`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ creation_id: containerData.id, access_token: account.accessToken }),
            }
          );
          const pubData = await publishRes.json();
          results[platform] = { success: publishRes.ok, id: pubData.id, message: publishRes.ok ? "Posted" : pubData.error?.message };
          break;
        }
        case "tiktok": {
          const ttRes = await fetch("https://open-api.tiktok.com/share/video/upload/", {
            method: "POST",
            headers: { "Content-Type": "application/json", "access-token": account.accessToken },
            body: JSON.stringify({ caption, url: mediaUrl }),
          });
          const ttData = await ttRes.json();
          results[platform] = { success: ttRes.ok, message: ttRes.ok ? "Posted" : ttData.message };
          break;
        }
        case "whatsapp": {
          const waRes = await fetch(
            `https://graph.facebook.com/v19.0/${account.phoneNumberId}/messages`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${account.accessToken}`,
              },
              body: JSON.stringify({
                messaging_product: "whatsapp",
                to: "status",
                type: mediaUrl ? "image" : "text",
                ...(mediaUrl
                  ? { image: { link: mediaUrl }, caption }
                  : { text: { body: caption } }),
              }),
            }
          );
          const waData = await waRes.json();
          results[platform] = { success: waRes.ok, id: waData.messages?.[0]?.id, message: waRes.ok ? "Sent" : waData.error?.message };
          break;
        }
        default:
          results[platform] = { success: false, message: "Unknown platform" };
      }
    } catch (err) {
      results[platform] = { success: false, message: err.message };
    }
  });

  await Promise.allSettled(requests);
  res.json({ success: true, results, scheduled: !!scheduleAt });
});
