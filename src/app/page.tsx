import WalletConnect from "../components/WalletConnect";
import GmGnButtons from "../components/GmGnButtons";
import StatsDisplay from "../components/StatsDisplay";
import ActivityFeed from "../components/ActivityFeed";

export default function Home() {
  return (
    <main className="flex flex-col">
      <WalletConnect />

      <section className="grid grid-cols-1 gap-4 border-t-[3px] border-black md:grid-cols-[2fr,3fr]">
        <div className="p-4">
          <GmGnButtons />
        </div>
        <div className="p-4 border-l-[3px] border-black">
          <StatsDisplay />
        </div>
      </section>

      <section className="mt-4 brutal-divider">
        <ActivityFeed />
      </section>
    </main>
  );
}
