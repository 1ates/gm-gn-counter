// Brutalist istatistik kartları - şu an için tamamen sahte veriler kullanılıyor
const StatsDisplay = () => {
  // Atölye başlangıcı için sabit mock sayılar
  const totalGm = 128;
  const totalGn = 96;
  const myGm = 7;
  const myGn = 4;

  return (
    <section className="flex flex-col gap-3 text-indigo-100">
      <header className="flex items-baseline justify-between">
        <h2 className="text-sm font-extrabold tracking-[0.35em] text-indigo-200">
          ON-CHAIN STATS (MOCK)
        </h2>
        <span className="text-[10px] font-semibold tracking-[0.25em]">
          DATA NOT LIVE YET
        </span>
      </header>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Toplam GM kartı - kırmızı aksan şekli */}
        <div className="relative brutal-card p-3 flex flex-col gap-2">
          <span className="accent-dot accent-dot--red -top-1 -left-1" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-[0.3em]">
              TOTAL GM
            </span>
            <span className="text-xs font-semibold tracking-[0.25em]">
              GLOBAL
            </span>
          </div>
          <div className="border-t-[3px] border-black pt-2">
            <span className="text-3xl font-extrabold tracking-[0.25em]">
              {totalGm}
            </span>
          </div>
        </div>

        {/* Toplam GN kartı - mor aksan şekli */}
        <div className="relative brutal-card p-3 flex flex-col gap-2">
          <span className="accent-dot accent-dot--purple -top-1 -right-1" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-[0.3em]">
              TOTAL GN
            </span>
            <span className="text-xs font-semibold tracking-[0.25em]">
              GLOBAL
            </span>
          </div>
          <div className="border-t-[3px] border-black pt-2">
            <span className="text-3xl font-extrabold tracking-[0.25em]">
              {totalGn}
            </span>
          </div>
        </div>

        {/* Kullanıcı GM kartı - yeşil aksan şekli */}
        <div className="relative brutal-card p-3 flex flex-col gap-2">
          <span className="accent-dot accent-dot--green -bottom-1 -left-1" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-[0.3em]">MY GM</span>
            <span className="text-xs font-semibold tracking-[0.25em]">
              PER WALLET
            </span>
          </div>
          <div className="border-t-[3px] border-black pt-2">
            <span className="text-3xl font-extrabold tracking-[0.25em]">
              {myGm}
            </span>
          </div>
        </div>

        {/* Kullanıcı GN kartı - sarı aksan şekli */}
        <div className="relative brutal-card p-3 flex flex-col gap-2">
          <span className="accent-dot accent-dot--yellow -bottom-1 -right-1" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-[0.3em]">MY GN</span>
            <span className="text-xs font-semibold tracking-[0.25em]">
              PER WALLET
            </span>
          </div>
          <div className="border-t-[3px] border-black pt-2">
            <span className="text-3xl font-extrabold tracking-[0.25em]">
              {myGn}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StatsDisplay;

