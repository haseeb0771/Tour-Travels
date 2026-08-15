"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import api from "./api";

export interface PaymentMethod {
  name: string;
  enabled: boolean;
  description: string;
  instructions: string;
}

export interface PaymentConfig {
  isJazzCashActive: boolean;
  isEasyPaisaActive: boolean;
  isStripeActive: boolean;
}

export interface SocialAccount {
  platform: "facebook" | "instagram" | "tiktok" | "whatsapp";
  enabled: boolean;
  pageId: string;
  accountId: string;
  phoneNumberId: string;
  clientKey: string;
  clientSecret: string;
  accessToken: string;
}

export interface SiteSettings {
  companyName: string;
  logo: string;
  email: string;
  phone: string;
  address: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  paymentMethods: PaymentMethod[];
  paymentConfig?: PaymentConfig;
  socialAccounts: SocialAccount[];
}

interface SettingsContextValue {
  settings: SiteSettings;
  loading: boolean;
  refresh: () => Promise<void>;
}

const defaultSettings: SiteSettings = {
  companyName: "Travel Pakistan",
  logo: "",
  email: "",
  phone: "",
  address: "",
  instagram: "",
  facebook: "",
  tiktok: "",
  paymentMethods: [],
  socialAccounts: [],
};

const SettingsContext = createContext<SettingsContextValue>({
  settings: defaultSettings,
  loading: true,
  refresh: async () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.get<{ success: boolean; settings: SiteSettings }>("/settings");
      setSettings(data.settings);
    } catch {
      // use defaults
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refresh }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
