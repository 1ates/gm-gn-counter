type ActivityItem = {
  user: string;
  type: "GM" | "GN";
  timestamp: string;
};

// Son işlemler listesi - şu an için zincirden bağımsız sahte loglar
const mockActivity: ActivityItem[] = [
  {
    user: "GABC...XY1",
    type: "GM",
    timestamp: "08:21 TESTNET",
  },
  {
    user: "GDEF...ZZ9",
    type: "GN",
    timestamp: "02:03 TESTNET",
  },
  {
    user: "G777...GMN",
    type: "GM",
    timestamp: "07:59 TESTNET",
  },
  {
    user: "G999...GNN",
    type: "GN",
    timestamp: "23:47 TESTNET",
  },
];

const ActivityFeed = () => {
  return (
    <section className="px-4 py-3 border-t-[3px] border-indigo-500/70 bg-transparent">
      <header className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-extrabold tracking-[0.35em] text-indigo-200">
          ACTIVITY LOG (MOCK)
        </h2>
        <span className="text-[10px] font-semibold tracking-[0.25em] text-indigo-300">
          LATEST 4 EVENTS
        </span>
      </header>

      <div className="border-t-[3px] border-indigo-500/70 mt-1 pt-2">
        <ul className="space-y-1 text-xs font-mono text-indigo-100">
          {mockActivity.map((item, index) => (
            // Burada key olarak index kullanmak eğitim için yeterli, gerçek uygulamada daha belirgin id tercih edilir
            <li
              key={`${item.user}-${index}`}
              className="flex items-center justify-between border-l-[3px] border-indigo-500/70 pl-2 pr-1 py-1 hover:shadow-lg hover:shadow-indigo-500/40 transition-shadow"
            >
              <span className="tracking-[0.15em]">
                [{item.timestamp}] {item.user}
              </span>
              <span className="font-extrabold tracking-[0.35em]">
                {item.type}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ActivityFeed;

