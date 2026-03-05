"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getNetwork,
  isConnected as freighterIsConnected,
  requestAccess,
} from "@stellar/freighter-api";

type SupportedNetwork = "TESTNET" | "OTHER" | "UNKNOWN";

type WalletContextValue = {
  publicKey: string | null;
  isConnected: boolean;
  isFreighterInstalled: boolean;
  network: SupportedNetwork;
  isTestnet: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
};

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [isFreighterInstalled, setIsFreighterInstalled] =
    useState<boolean>(false);
  const [network, setNetwork] = useState<SupportedNetwork>("UNKNOWN");

  // Uygulama ilk yüklendiğinde Freighter eklentisinin varlığını kontrol eder
  useEffect(() => {
    if (typeof window === "undefined") return;

    const detectFreighter = async () => {
      try {
        const result = await freighterIsConnected();
        // isConnected alanı true ise, tarayıcıda Freighter eklentisi var demektir
        setIsFreighterInstalled(
          Boolean("isConnected" in result && result.isConnected),
        );
      } catch (error) {
        console.error("Freighter detection failed", error);
        setIsFreighterInstalled(false);
      }
    };

    void detectFreighter();
  }, []);

  const connect = useCallback(async () => {
    // Freighter yoksa kullanıcıyı rahatsız etmeden sessizce çık
    if (!isFreighterInstalled) {
      return;
    }

    try {
      // requestAccess, kullanıcıya açılır pencere göstererek adres paylaşımını ister
      const access = await requestAccess();

      if ("error" in access && access.error) {
        console.error("Freighter access error", access.error);
        return;
      }

      const address = "address" in access ? access.address : null;
      if (!address) {
        return;
      }

      setPublicKey(address);

      // Bağlantıdan sonra ağ bilgisini okuyup testnet doğrulaması yapıyoruz
      const networkObj = await getNetwork();
      if ("error" in networkObj && networkObj.error) {
        console.error("Freighter network error", networkObj.error);
        setNetwork("UNKNOWN");
      } else if ("network" in networkObj) {
        setNetwork(networkObj.network === "TESTNET" ? "TESTNET" : "OTHER");
      }
    } catch (error) {
      // Atölye için hatayı sadece konsola yazmak yeterli
      console.error("Freighter connect failed", error);
    }
  }, [isFreighterInstalled]);

  const disconnect = useCallback(() => {
    // Freighter API tarafında özel bir disconnect fonksiyonu yok;
    // bu yüzden yalnızca yerel durumu temizliyoruz
    setPublicKey(null);
    setNetwork("UNKNOWN");
  }, []);

  const value: WalletContextValue = {
    publicKey,
    isConnected: Boolean(publicKey),
    isFreighterInstalled,
    network,
    isTestnet: network === "TESTNET",
    connect,
    disconnect,
  };

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextValue => {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    // Bu hata, sağlayıcı sarmalanmadan kanca kullanılırsa geliştiriciyi uyarır
    throw new Error("useWallet must be used within a WalletProvider");
  }

  return ctx;
};

