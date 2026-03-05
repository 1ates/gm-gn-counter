/* eslint-disable react/jsx-no-comment-textnodes */
"use client";

import { useEffect, useState } from "react";
import { useWallet } from "../context/WalletContext";

// GM / GN ana aksiyon kartları - brutalist, kalın kenarlı butonlar
const GmGnButtons = () => {
  const { isConnected } = useWallet();

  // Cüzdan bağlı değilken butonların devre dışı olması gerekiyor
  const disabled = !isConnected;

  const [justActivated, setJustActivated] = useState(false);

  // Cüzdan bağlandığı an için tek seferlik küçük bir animasyon uygular
  useEffect(() => {
    if (isConnected) {
      setJustActivated(true);
      const timer = setTimeout(() => setJustActivated(false), 200);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isConnected]);

  const handleGmClick = () => {
    // Şimdilik sadece tıklamayı logluyoruz, zincir entegrasyonu daha sonra gelecek
    console.log("GM tıklandı (henüz zincire yazılmıyor)");
  };

  const handleGnClick = () => {
    // Şimdilik sadece tıklamayı logluyoruz, zincir entegrasyonu daha sonra gelecek
    console.log("GN tıklandı (henüz zincire yazılmıyor)");
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* GM kartı - sarı aksan ve güneş ikonlu */}
      <button
        type="button"
        disabled={disabled}
        onClick={handleGmClick}
        className={`relative brutal-card flex flex-col items-stretch justify-between px-4 py-5 text-left ${
          disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
        } ${justActivated && !disabled ? "brutal-activate-once" : ""}`}
      >
        {/* Sarı aksan noktası - kart köşesinde küçük bir vurgu */}
        <span className="accent-dot accent-dot--yellow -top-1 -left-1" />

        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="icon-square w-16 h-16">
            {/* Basit line-art güneş simgesi - tipografik sembol ile */}
            <span className="text-3xl font-bold text-amber-300">☼</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs font-semibold tracking-[0.3em] text-indigo-200">
              MORNING SIGNAL
            </span>
            <span className="text-4xl font-extrabold tracking-[0.35em] text-indigo-50">
              GM
            </span>
          </div>
        </div>

        <div className="border-t-[3px] border-black pt-2 text-xs font-semibold tracking-[0.2em]">
          PRESS TO BROADCAST YOUR MORNING
        </div>
      </button>

      {/* GN kartı - mavi aksan ve ay ikonlu */}
      <button
        type="button"
        disabled={disabled}
        onClick={handleGnClick}
        className={`relative brutal-card flex flex-col items-stretch justify-between px-4 py-5 text-left ${
          disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
        } ${justActivated && !disabled ? "brutal-activate-once" : ""}`}
      >
        {/* Mavi aksan noktası - kart köşesinde küçük bir vurgu */}
        <span className="accent-dot accent-dot--blue -top-1 -right-1" />

        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="icon-square w-16 h-16">
            {/* Basit line-art ay simgesi - tipografik sembol ile */}
            <span className="text-3xl font-bold text-sky-300">☾</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs font-semibold tracking-[0.3em] text-indigo-200">
              NIGHT SIGNAL
            </span>
            <span className="text-4xl font-extrabold tracking-[0.35em] text-indigo-50">
              GN
            </span>
          </div>
        </div>

        <div className="border-t-[3px] border-black pt-2 text-xs font-semibold tracking-[0.2em]">
          PRESS TO SIGN OFF FOR THE NIGHT
        </div>
      </button>
    </div>
  );
};

export default GmGnButtons;

