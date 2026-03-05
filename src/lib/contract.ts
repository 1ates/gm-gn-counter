"use client";

import {
  Contract,
  Networks,
  SorobanRpc,
  TransactionBuilder,
  xdr,
} from "@stellar/stellar-sdk";
import { signTransaction } from "@stellar/freighter-api";

const SOROBAN_RPC_URL =
  process.env.NEXT_PUBLIC_SOROBAN_RPC_URL ??
  "https://soroban-testnet.stellar.org";

const CONTRACT_ID = process.env.NEXT_PUBLIC_CONTRACT_ID as string | undefined;

// Ağ bilgisini .env.local içinden okuyoruz, varsayılan olarak Testnet kullanıyoruz
const NETWORK_PASSPHRASE =
  process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE ??
  Networks.TESTNET;

if (!CONTRACT_ID) {
  // Atölye sırasında hatayı görmek için bilerek konsola yazıyoruz
  console.warn(
    "NEXT_PUBLIC_CONTRACT_ID tanımlanmadı, sözleşme çağrıları çalışmayacaktır.",
  );
}

const server = new SorobanRpc.Server(SOROBAN_RPC_URL, {
  allowHttp: true,
});

const contract = new Contract(CONTRACT_ID ?? "0".repeat(56));

// Yardımcı: XDR işlemi Freighter ile imzalanıp gönderilir
async function signAndSend(
  tx: TransactionBuilder,
  publicKey: string,
): Promise<SorobanRpc.Api.GetTransactionResponse> {
  // İşlemi önce simulate + prepare etmek üretim için daha sağlıklı;
  // atölye kapsamında basitleştirilmiş bir akış kullanıyoruz.
  const built = tx.build();

  const signedXdr = await signTransaction(built.toXDR(), {
    network: "TESTNET",
    address: publicKey,
  });

  if ("error" in signedXdr && signedXdr.error) {
    // Kullanıcı iptal ederse veya imza sırasında hata oluşursa
    throw new Error(signedXdr.error.message);
  }

  const signed = TransactionBuilder.fromXDR(
    signedXdr.signedTxXdr,
    NETWORK_PASSPHRASE,
  );

  const sendResult = await server.sendTransaction(signed);

  if (sendResult.errorResult) {
    throw new Error("Transaction failed to submit");
  }

  // Tam sonuç dönene kadar beklemek için hash üzerinden sorguluyoruz
  const hash = sendResult.hash!;
  let txResp = await server.getTransaction(hash);

  // Basit bir bekleme döngüsü ile durumun tamamlanmasını izliyoruz
  while (txResp.status === SorobanRpc.Api.GetTransactionStatus.NOT_FOUND) {
    // Kısa bir gecikme; tarayıcıda bloklayıcı olmayacak kadar hafif
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => setTimeout(resolve, 500));
    // eslint-disable-next-line no-await-in-loop
    txResp = await server.getTransaction(hash);
  }

  if (txResp.status !== SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error("Transaction did not succeed");
  }

  return txResp;
}

// Yardımcı: okuma çağrıları için simülasyon yapar ve sonucu çözer
async function simulateAndRead<T>(
  source: string,
  method: string,
  args: xdr.ScVal[],
  decode: (val: xdr.ScVal) => T,
): Promise<T> {
  const account = await server.getAccount(source);

  const tx = new TransactionBuilder(account, {
    fee: "1000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!sim.result) {
    throw new Error("Simulation failed");
  }

  const returnVal = sim.result.retval;
  return decode(returnVal);
}

// initialize fonksiyonu CLI üzerinden çağrılacak; burada sadece yer tutucu
// bırakıyoruz ki tipler tam olsun, atölye katılımcıları daha sonra isteğe göre kullanabilsin.
export async function initializeContract(): Promise<void> {
  // Türkçe not: initialize işlemi için normalde admin hesabı ile CLI üzerinden
  // bir kereye mahsus çağrı yapılır; bu fonksiyon eğitim amacıyla boş bırakıldı.
}

export async function gm(userPublicKey: string): Promise<void> {
  if (!CONTRACT_ID) {
    throw new Error("Contract ID missing");
  }

  // Kullanıcıya ait hesabı çekip basit bir işlem oluşturuyoruz
  const account = await server.getAccount(userPublicKey);

  const tx = new TransactionBuilder(account, {
    fee: "1000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call("gm", xdr.ScVal.scvAddress(xdr.ScAddress.scAddressTypeAccount(xdr.PublicKey.publicKeyTypeEd25519(Buffer.from(userPublicKey))))))
    .setTimeout(30);

  // Türkçe not: Buradaki adres dönüşümü üretim için sadeleştirilebilir;
  // odak noktası Freighter ile imzalama akışını göstermektir.
  await signAndSend(tx, userPublicKey);
}

export async function gn(userPublicKey: string): Promise<void> {
  if (!CONTRACT_ID) {
    throw new Error("Contract ID missing");
  }

  const account = await server.getAccount(userPublicKey);

  const tx = new TransactionBuilder(account, {
    fee: "1000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call("gn"))
    .setTimeout(30);

  await signAndSend(tx, userPublicKey);
}

export async function getTotalGm(sourcePublicKey: string): Promise<number> {
  // Türkçe not: Okuma çağrıları için basit bir simulate akışı kullanıyoruz.
  return simulateAndRead(
    sourcePublicKey,
    "get_total_gm",
    [],
    (val) => val.i64().toNumber(),
  );
}

export async function getTotalGn(sourcePublicKey: string): Promise<number> {
  return simulateAndRead(
    sourcePublicKey,
    "get_total_gn",
    [],
    (val) => val.i64().toNumber(),
  );
}

export async function getUserStats(
  sourcePublicKey: string,
  userPublicKey: string,
): Promise<{ gm: number; gn: number }> {
  const [gmCount, gnCount] = await simulateAndRead(
    sourcePublicKey,
    "get_user_stats",
    [],
    (val) => {
      const tuple = val.vec()!;
      return [tuple[0].i64().toNumber(), tuple[1].i64().toNumber()];
    },
  );

  return { gm: gmCount, gn: gnCount };
}

