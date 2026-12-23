import { createRoot } from "react-dom/client";
import { catalog } from "../home/catalog";
import { nextParcel, parcels, spent, type Receipt, type Wallet } from "./model";
import "./wallet.css";

function gain(coins: number, xp: number) {
  return `+${coins} coins · +${xp} XP`;
}

function Entry({ receipt: r }: { receipt: Receipt }) {
  const p = r.parcel;
  return (
    <article className="walletReceipt">
      <div>
        <strong>{r.title}</strong>
        <time>{r.day}</time>
      </div>
      <div>
        <span>{r.guided ? "Guided" : "Practice"}</span>
        <b>{gain(r.coins - (p?.coins ?? 0), r.xp - (p?.xp ?? 0))}</b>
      </div>
      {r.breakdown && <small>{r.breakdown}</small>}
      {p && (
        <div>
          <span>Parcel · Day {p.index}</span>
          <b>{gain(p.coins, p.xp)}</b>
        </div>
      )}
    </article>
  );
}

function Contents({ wallet, xp }: { wallet: Wallet; xp: number }) {
  const next = nextParcel(wallet);
  return (
    <>
      <div className="walletTotals">
        <strong>
          <b id="walletBalance">{wallet.coins}</b> coins
        </strong>
        <span>{xp.toLocaleString()} XP</span>
      </div>
      <h3 id="walletNext">
        Next parcel · Day {next.index}{" "}
        <small>{gain(next.coins, next.xp)}</small>
      </h3>
      <div className="parcelGrid">
        {parcels.map(({ index, coins, xp }) => (
          <div
            key={index}
            role="group"
            aria-label={`Day ${index}, ${coins} coins, ${xp} XP`}
            aria-current={index === next.index ? "step" : undefined}
          >
            <span>Day {index}</span>
            <b>{coins}</b>
            <small>{xp} XP</small>
          </div>
        ))}
      </div>
      <p>
        Byte delivers coins and XP automatically on your first successful solve
        each day. Miss a day? Keep your place. Day 7 loops back to Day 1.
      </p>
      {!!wallet.purchases?.length && (
        <section className="walletReceipt">
          <div>
            <h3>Home purchases</h3>
            <strong>{spent(wallet.purchases)} coins spent</strong>
          </div>
          {wallet.purchases.map((id) => (
            <div key={id}>
              <span>{catalog[id].name}</span>
              <b>−{catalog[id].price} coins</b>
            </div>
          ))}
        </section>
      )}
      <h3>Recent receipts</h3>
      {wallet.history.length ? (
        wallet.history.map((receipt, i) => <Entry receipt={receipt} key={i} />)
      ) : (
        <p>Solve a coding problem to earn your first parcel.</p>
      )}
    </>
  );
}

export function mountWallet(read: () => Wallet, readXP: () => number) {
  const button = document.getElementById("walletButton")!;
  const count = document.getElementById("walletCount")!;
  const dialog = document.createElement("dialog");
  dialog.id = "walletDialog";
  dialog.setAttribute("aria-labelledby", "walletTitle");
  const toast = document.createElement("div");
  toast.id = "walletToast";
  toast.setAttribute("aria-live", "polite");
  document.body.append(dialog, toast);
  const panel = createRoot(dialog);
  const render = () =>
    panel.render(
      <>
        <div className="walletTop">
          <h2 id="walletTitle">Wallet</h2>
          <button id="walletClose" onClick={() => dialog.close()}>
            Close
          </button>
        </div>
        <div className="walletBody">
          <Contents wallet={read()} xp={readXP()} />
        </div>
      </>,
    );
  render();
  button.onclick = () => {
    render();
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  let timer: number;
  function refresh(receipt?: Receipt) {
    const { coins } = read();
    count.textContent = coins.toLocaleString();
    button.title = `Wallet · ${coins} coins · Daily parcels and receipts`;
    button.setAttribute("aria-label", button.title);
    if (dialog.open) render();
    if (!receipt) return;
    clearTimeout(timer);
    const label = receipt.parcel ? "Daily parcel included" : "Practice reward";
    toast.textContent = label + " · " + gain(receipt.coins, receipt.xp);
    timer = window.setTimeout(() => {
      toast.textContent = "";
    }, 4200);
  }
  refresh();
  return refresh;
}
