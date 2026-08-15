"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import GlassInput from "@/components/ui/glass-input";
import GlassButton from "@/components/ui/glass-button";
import GlassToggle from "@/components/ui/glass-toggle";
import { useToast } from "@/components/ui/glass-toaster";
import { useSettings, type PaymentMethod, type SocialAccount, type PaymentConfig } from "@/lib/settings-context";
import { Plus, Trash2, CheckCircle, XCircle, Loader, Sun, Moon } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import api from "@/lib/api";

const defaultPayment: PaymentMethod = { name: "", enabled: true, description: "", instructions: "" };

const platformLabels: Record<string, string> = {
  facebook: "Facebook Page",
  instagram: "Instagram Business",
  tiktok: "TikTok",
  whatsapp: "WhatsApp Business",
};

type Tab = "general" | "social";

export default function AdminSettingsPage() {
  const { theme, toggle } = useTheme();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { settings, refresh } = useSettings();
  const [tab, setTab] = useState<Tab>("general");
  const [general, setGeneral] = useState({ companyName: "", logo: "", email: "", phone: "", address: "", instagram: "", facebook: "", tiktok: "" });
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({ isJazzCashActive: true, isEasyPaisaActive: true, isStripeActive: false });
  const [payments, setPayments] = useState<PaymentMethod[]>([]);
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>([]);
  const [saving, setSaving] = useState(false);
  const [testingPlat, setTestingPlat] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { success: boolean; message: string }>>({});

  useEffect(() => {
    if (searchParams.get("tab") === "social") setTab("social");
  }, [searchParams]);

  useEffect(() => {
    setGeneral({
      companyName: settings.companyName,
      logo: settings.logo,
      email: settings.email,
      phone: settings.phone,
      address: settings.address,
      instagram: settings.instagram,
      facebook: settings.facebook,
      tiktok: settings.tiktok,
    });
    if (settings.paymentConfig) setPaymentConfig(settings.paymentConfig);
  }, [settings]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPayments(settings.paymentMethods.length > 0 ? settings.paymentMethods : [defaultPayment]);
  }, [settings]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSocialAccounts(
      settings.socialAccounts.length > 0
        ? settings.socialAccounts
        : [
            { platform: "facebook", enabled: false, pageId: "", accountId: "", phoneNumberId: "", clientKey: "", clientSecret: "", accessToken: "" },
            { platform: "instagram", enabled: false, pageId: "", accountId: "", phoneNumberId: "", clientKey: "", clientSecret: "", accessToken: "" },
            { platform: "tiktok", enabled: false, pageId: "", accountId: "", phoneNumberId: "", clientKey: "", clientSecret: "", accessToken: "" },
            { platform: "whatsapp", enabled: false, pageId: "", accountId: "", phoneNumberId: "", clientKey: "", clientSecret: "", accessToken: "" },
          ]
    );
  }, [settings]);

  const updatePayment = (index: number, field: keyof PaymentMethod, value: string | boolean) => {
    setPayments((prev) => prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)));
  };

  const addPayment = () => setPayments((prev) => [...prev, { ...defaultPayment }]);
  const removePayment = (index: number) => setPayments((prev) => prev.filter((_, i) => i !== index));

  const updateSocial = (platform: string, field: keyof SocialAccount, value: string | boolean) => {
    setSocialAccounts((prev) => prev.map((a) => (a.platform === platform ? { ...a, [field]: value } : a)));
  };

  const testConnection = async (platform: string) => {
    setTestingPlat(platform);
    setTestResults((prev) => ({ ...prev, [platform]: { success: false, message: "Testing..." } }));
    try {
      const data = await api.post<{ success: boolean; connected: boolean; message: string }>("/social/test-connection", { platform });
      setTestResults((prev) => ({ ...prev, [platform]: { success: data.connected, message: data.message } }));
    } catch (err: any) {
      setTestResults((prev) => ({ ...prev, [platform]: { success: false, message: err.message || "Connection failed" } }));
    } finally {
      setTestingPlat(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/settings", { ...general, paymentConfig, paymentMethods: payments, socialAccounts });
      await refresh();
      toast("success", "Settings saved", "Your changes have been updated.");
    } catch {
      toast("error", "Failed to save", "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "general", label: "General" },
    { key: "social", label: "Social Accounts" },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <GlassBadge variant="info" size="md">Configuration</GlassBadge>
        <h1 className="text-2xl md:text-3xl font-bold mt-2">Settings</h1>
        <p className="text-secondary text-sm">Manage your application and social media settings.</p>
      </div>

      <div className="flex items-center justify-center gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-5 py-2 rounded-xl text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer ${
              tab === t.key ? "bg-primary text-white shadow-lg shadow-primary/20" : "glass text-secondary hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "general" && (
        <>
          <GlassCard className="p-6 space-y-4">
            <h2 className="font-semibold">Appearance</h2>
            <p className="text-xs text-muted">Toggle between light and dark mode for the admin panel.</p>
            <div className="flex items-center gap-4">
              <button
                onClick={toggle}
                className="flex items-center gap-3 px-5 py-3 rounded-xl glass hover:bg-glass-light transition-all cursor-pointer"
              >
                {theme === "dark" ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-indigo-400" />}
                <span className="text-sm font-medium">{theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
              </button>
              <span className="text-xs text-muted">Current: {theme === "dark" ? "Dark" : "Light"}</span>
            </div>
          </GlassCard>

          <GlassCard className="p-6 space-y-5">
            <h2 className="font-semibold">General Settings</h2>
            <GlassInput label="Agency Name" value={general.companyName} onChange={(e) => setGeneral({ ...general, companyName: e.target.value })} />
            <GlassInput label="Logo URL" value={general.logo} onChange={(e) => setGeneral({ ...general, logo: e.target.value })} />
            <GlassInput label="Contact Email" type="email" value={general.email} onChange={(e) => setGeneral({ ...general, email: e.target.value })} />
            <GlassInput label="Contact Phone" value={general.phone} onChange={(e) => setGeneral({ ...general, phone: e.target.value })} />
            <GlassInput label="Address" value={general.address} onChange={(e) => setGeneral({ ...general, address: e.target.value })} />
            <div className="border-t border-glass pt-4">
              <h3 className="text-sm font-semibold text-secondary mb-3">Social Media Links (for Contact section)</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <GlassInput label="Instagram (username or URL)" value={general.instagram} onChange={(e) => setGeneral({ ...general, instagram: e.target.value })} />
                <GlassInput label="Facebook (username or URL)" value={general.facebook} onChange={(e) => setGeneral({ ...general, facebook: e.target.value })} />
                <GlassInput label="TikTok (username or URL)" value={general.tiktok} onChange={(e) => setGeneral({ ...general, tiktok: e.target.value })} />
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Payment Methods</h2>
              <button onClick={addPayment} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors cursor-pointer">
                <Plus size={14} /> Add Method
              </button>
            </div>
            {payments.map((pm, i) => (
              <div key={i} className="glass rounded-xl p-4 space-y-4 relative">
                <div className="flex items-center justify-between gap-3">
                  <GlassInput placeholder="Method name" value={pm.name} onChange={(e) => updatePayment(i, "name", e.target.value)} className="text-sm font-medium" />
                  <div className="flex items-center gap-3 shrink-0">
                    <GlassToggle checked={pm.enabled} onChange={(v) => updatePayment(i, "enabled", v)} label="Active" />
                    {payments.length > 1 && (
                      <button onClick={() => removePayment(i)} className="text-muted hover:text-red-400 transition-colors cursor-pointer">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
                <GlassInput placeholder="Short description" value={pm.description} onChange={(e) => updatePayment(i, "description", e.target.value)} />
              </div>
            ))}
          </GlassCard>

          <GlassCard className="p-6 space-y-5">
            <h2 className="font-semibold">Payment Gateways</h2>
            <p className="text-xs text-muted">Enable or disable payment gateways. Only active gateways will appear in the checkout modal.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`glass rounded-xl p-4 border transition-all ${paymentConfig.isJazzCashActive ? "border-amber-500/30" : "border-transparent opacity-60"}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold">JazzCash</span>
                  <GlassToggle checked={paymentConfig.isJazzCashActive} onChange={(v) => setPaymentConfig((p) => ({ ...p, isJazzCashActive: v }))} />
                </div>
                <p className="text-[10px] text-muted">Mobile wallet payments via JazzCash</p>
              </div>
              <div className={`glass rounded-xl p-4 border transition-all ${paymentConfig.isEasyPaisaActive ? "border-emerald-500/30" : "border-transparent opacity-60"}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold">EasyPaisa</span>
                  <GlassToggle checked={paymentConfig.isEasyPaisaActive} onChange={(v) => setPaymentConfig((p) => ({ ...p, isEasyPaisaActive: v }))} />
                </div>
                <p className="text-[10px] text-muted">Mobile wallet payments via EasyPaisa</p>
              </div>
              <div className={`glass rounded-xl p-4 border transition-all ${paymentConfig.isStripeActive ? "border-indigo-500/30" : "border-transparent opacity-60"}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold">Stripe</span>
                  <GlassToggle checked={paymentConfig.isStripeActive} onChange={(v) => setPaymentConfig((p) => ({ ...p, isStripeActive: v }))} />
                </div>
                <p className="text-[10px] text-muted">Credit/debit card payments via Stripe</p>
              </div>
            </div>
          </GlassCard>

        </>
      )}

      {tab === "social" && (
        <GlassCard className="p-6 space-y-6">
          <h2 className="font-semibold">Social Media API Credentials</h2>
          {socialAccounts.map((acc) => (
            <div key={acc.platform} className="glass rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold capitalize">{platformLabels[acc.platform] || acc.platform}</span>
                  {testResults[acc.platform] && (
                    <span className={`flex items-center gap-1 text-xs ${testResults[acc.platform].success ? "text-green-400" : "text-red-400"}`}>
                      {testResults[acc.platform].success ? <CheckCircle size={12} /> : <XCircle size={12} />}
                      {testResults[acc.platform].message}
                    </span>
                  )}
                </div>
                <GlassToggle checked={acc.enabled} onChange={(v) => updateSocial(acc.platform, "enabled", v)} label="Active" />
              </div>

              {acc.platform === "facebook" && (
                <>
                  <div className="text-xs text-muted bg-white/5 rounded-xl px-4 py-3 space-y-1 border border-glass">
                    <p className="text-amber-400 font-medium mb-1">How to get these credentials:</p>
                    <p>1. Go to <strong>developers.facebook.com</strong> → Create App → Business type</p>
                    <p>2. Add <strong>Facebook Page API</strong> product to your app</p>
                    <p>3. Go to <strong>Tools & Support → Graph API Explorer</strong></p>
                    <p>4. Select your app, Page, and get a <strong>Page Access Token</strong> (with <code>pages_manage_posts</code> permission)</p>
                    <p>5. Your <strong>Page ID</strong> is in Page Settings → About → Page ID</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <GlassInput label="Page ID" value={acc.pageId} onChange={(e) => updateSocial(acc.platform, "pageId", e.target.value)} />
                    <GlassInput label="Page Access Token" type="password" value={acc.accessToken} onChange={(e) => updateSocial(acc.platform, "accessToken", e.target.value)} />
                  </div>
                </>
              )}

              {acc.platform === "instagram" && (
                <>
                  <div className="text-xs text-muted bg-white/5 rounded-xl px-4 py-3 space-y-1 border border-glass">
                    <p className="text-amber-400 font-medium mb-1">How to get these credentials:</p>
                    <p>1. You need a <strong>Facebook Business App</strong> with <strong>Instagram Graph API</strong> enabled</p>
                    <p>2. Your Instagram account must be a <strong>Business or Creator</strong> account</p>
                    <p>3. Go to <strong>Graph API Explorer</strong>, select your app + <strong>Instagram Business Account</strong></p>
                    <p>4. Generate token with <code>instagram_basic</code>, <code>instagram_content_publish</code> permissions</p>
                    <p>5. <strong>Account ID</strong> is the numeric ID from <code>GET /me/accounts</code> → Instagram Business Account</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <GlassInput label="Instagram Account ID" value={acc.accountId} onChange={(e) => updateSocial(acc.platform, "accountId", e.target.value)} />
                    <div className="md:col-span-2">
                      <GlassInput label="Meta Access Token" type="password" value={acc.accessToken} onChange={(e) => updateSocial(acc.platform, "accessToken", e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              {acc.platform === "tiktok" && (
                <>
                  <div className="text-xs text-muted bg-white/5 rounded-xl px-4 py-3 space-y-1 border border-glass">
                    <p className="text-amber-400 font-medium mb-1">How to get these credentials:</p>
                    <p>1. Go to <strong>developers.tiktok.com</strong> → Create App</p>
                    <p>2. Enable <strong>Video Upload</strong> and <strong>Share</strong> permissions</p>
                    <p>3. <strong>Client Key</strong> (App ID) and <strong>Client Secret</strong> are on the app dashboard</p>
                    <p>4. Generate an <strong>Access Token</strong> via OAuth with <code>video.upload</code> scope</p>
                    <p>5. Token must have <strong>video.publish</strong> permission to post content</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <GlassInput label="Client Key" value={acc.clientKey} onChange={(e) => updateSocial(acc.platform, "clientKey", e.target.value)} />
                    <GlassInput label="Client Secret" type="password" value={acc.clientSecret} onChange={(e) => updateSocial(acc.platform, "clientSecret", e.target.value)} />
                    <div className="md:col-span-2">
                      <GlassInput label="Access Token" type="password" value={acc.accessToken} onChange={(e) => updateSocial(acc.platform, "accessToken", e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              {acc.platform === "whatsapp" && (
                <>
                  <div className="text-xs text-muted bg-white/5 rounded-xl px-4 py-3 space-y-1 border border-glass">
                    <p className="text-amber-400 font-medium mb-1">How to get these credentials:</p>
                    <p>1. Go to <strong>business.facebook.com</strong> → Create WhatsApp Business Account</p>
                    <p>2. Register a phone number (this cannot be changed later)</p>
                    <p>3. Go to <strong>Meta Business Suite → WhatsApp → API Setup</strong></p>
                    <p>4. Your <strong>Phone Number ID</strong> is shown at the top of API Setup page</p>
                    <p>5. Click <strong>Generate Token</strong> — the <strong>Access Token</strong> is shown once; save it immediately</p>
                    <p className="text-amber-400/70 mt-1">Note: The WhatsApp Cloud API is free, only per-conversation charges apply.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <GlassInput label="Phone Number ID" value={acc.phoneNumberId} onChange={(e) => updateSocial(acc.platform, "phoneNumberId", e.target.value)} />
                    <GlassInput label="Access Token" type="password" value={acc.accessToken} onChange={(e) => updateSocial(acc.platform, "accessToken", e.target.value)} />
                  </div>
                </>
              )}

              <div className="pt-1">
                <GlassButton
                  variant="ghost"
                  size="sm"
                  onClick={() => testConnection(acc.platform)}
                  disabled={testingPlat === acc.platform || !acc.accessToken}
                >
                  {testingPlat === acc.platform ? <Loader size={14} className="animate-spin" /> : null}
                  {testingPlat === acc.platform ? " Testing..." : "Test Connection"}
                </GlassButton>
              </div>
            </div>
          ))}
        </GlassCard>
      )}

      <div className="text-center pb-4">
        <GlassButton variant="primary" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </GlassButton>
      </div>
    </div>
  );
}
