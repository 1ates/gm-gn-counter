/* eslint-disable react/jsx-no-comment-textnodes */
"use client";

import { useWallet } from "../context/WalletContext";
import { useTheme } from "../context/ThemeContext";

// Cüzdan bağlantı çubuğu - Freighter ile bağlantı durumunu gösterir
const WalletConnect = () => {
  const {
    publicKey,
    isConnected,
    isFreighterInstalled,
    isTestnet,
    network,
    connect,
    disconnect,
  } = useWallet();

  const { mode, toggleTheme } = useTheme();

  // Adresi GABC...XYZ formatına benzer şekilde kısaltır
  const shortAddress = publicKey
    ? `${publicKey.slice(0, 4)}...${publicKey.slice(-3)}`
    : "";

  return (
    <header className="flex items-stretch justify-between brutal-card border-b border-indigo-500/70 border-t-0 border-l-0 border-r-0">
      {/* Sol tarafta uygulama başlığı - gazete manşeti hissi */}
      <div className="flex items-center gap-3 px-4 py-3 border-r border-indigo-500/70">
        <span className="text-xs tracking-[0.35em] font-bold text-indigo-300">
          STELLAR WORKSHOP
        </span>
        <span className="text-xl font-extrabold tracking-[0.3em] text-indigo-100">
          GM GN COUNTER
        </span>
      </div>

      {/* Sağ tarafta cüzdan alanı - Freighter durumuna göre içerik değişir */}
      <div className="relative flex items-center gap-3 px-4 py-3">
        {/* Tema geçiş butonu - dark / light mod arasında geçiş */}
        <button
          type="button"
          onClick={toggleTheme}
          className="hidden sm:inline-flex items-center gap-1 px-3 py-1 text-[10px] font-extrabold tracking-[0.25em] border border-indigo-300/70 rounded-full bg-indigo-500/15 hover:bg-indigo-500/30 hover:shadow-[0_0_18px_rgba(129,140,248,0.8)] transition"
        >
          {/* Türkçe not: Bu buton yalnızca body üzerindeki tema datasını değiştirir */}
          <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
          {mode === "dark" ? "LIGHT MODE" : "DARK MODE"}
        </button>
        {!isFreighterInstalled ? (
          <div className="brutal-card px-4 py-2 flex flex-col gap-1">
            {/* Freighter yüklü değilse kullanıcıya yönlendirme linki göster */}
            <span className="text-xs font-bold tracking-[0.22em] text-sky-200">
              FREIGHTER NOT DETECTED
            </span>
            <a
              href="https://docs.freighter.app"
              target="_blank"
              rel="noreferrer"
              className="text-[10px] font-semibold tracking-[0.25em] underline text-indigo-300"
            >
              INSTALL BROWSER EXTENSION
            </a>
          </div>
        ) : (
          <div className="flex flex-col items-end gap-1">
            <div className="brutal-card px-4 py-2 flex items-center gap-3">
              {isConnected ? (
                <>
                  {/* Bağlı durumda kısaltılmış adresi ve testnet etiketini göster */}
                  <span className="text-xs font-bold tracking-[0.25em] text-indigo-100">
                    {shortAddress}
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.25em]">
                    {isTestnet ? "TESTNET" : `NETWORK: ${network}`}
                  </span>
                  <button
                    type="button"
                    onClick={disconnect}
                    className="text-[10px] font-extrabold tracking-[0.25em] px-2 py-1 border border-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 transition"
                  >
                    {/* Bu buton sadece yerel durumu temizler, zincirle etkileşime girmez */}
                    DISCONNECT
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs font-bold tracking-[0.25em]">
                    WALLET: DISCONNECTED
                  </span>
                  <button
                    type="button"
                    onClick={connect}
                    className="text-[10px] font-extrabold tracking-[0.25em] px-3 py-1 border border-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 transition"
                  >
                    {/* Bu buton Freighter açılır penceresini tetikler */}
                    CONNECT WALLET
                  </button>
                </>
              )}
            </div>
            {isConnected && !isTestnet && (
              <span className="text-[10px] font-extrabold tracking-[0.25em] text-rose-300">
                WARNING: SWITCH FREIGHTER TO TESTNET
              </span>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default WalletConnect;


