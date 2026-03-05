#![no_std]

use soroban_sdk::{
    contract, contracterror, contractimpl, symbol_short, Address, Env, Symbol,
};

// Toplam sayaç anahtarları için semboller
const TOTAL_GM_KEY: Symbol = symbol_short!("total_gm");
const TOTAL_GN_KEY: Symbol = symbol_short!("total_gn");
const ADMIN_KEY: Symbol = symbol_short!("admin");

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum ContractError {
    // Sözleşme initialize çağrılmadan önce kullanılırsa dönen hata
    NotInitialized = 1,
    // Aynı sözleşme ikinci kez initialize edilmeye çalışılırsa dönen hata
    AlreadyInitialized = 2,
}

#[derive(Clone, Debug, Eq, PartialEq)]
pub struct UserStats {
    pub gm: u64,
    pub gn: u64,
}

// Yardımcı fonksiyon: depodan kullanıcı istatistiklerini okur veya yoksa sıfır döner
fn read_user_stats(env: &Env, user: &Address) -> UserStats {
    let store = env.storage().persistent();
    if let Some((gm, gn)) = store.get::<_, (u64, u64)>(user) {
        UserStats { gm, gn }
    } else {
        UserStats { gm: 0, gn: 0 }
    }
}

// Yardımcı fonksiyon: kullanıcı istatistiklerini depoya yazar
fn write_user_stats(env: &Env, user: &Address, stats: &UserStats) {
    let store = env.storage().persistent();
    store.set(user, (stats.gm, stats.gn));
}

// Yardımcı fonksiyon: initialize edilip edilmediğini kontrol eder
fn ensure_initialized(env: &Env) -> Result<(), ContractError> {
    let instance = env.storage().instance();
    let has_admin = instance.has(&ADMIN_KEY);
    if !has_admin {
        return Err(ContractError::NotInitialized);
    }
    Ok(())
}

#[contract]
pub struct GmGnCounter;

#[contractimpl]
impl GmGnCounter {
    // initialize(env, admin) — sözleşmeyi başlatır, admini atar, sayaçları sıfırlar
    pub fn initialize(env: Env, admin: Address) -> Result<(), ContractError> {
        let instance = env.storage().instance();

        // Eğer admin zaten kayıtlıysa ikinci kez initialize etmeye izin verme
        if instance.has(&ADMIN_KEY) {
            return Err(ContractError::AlreadyInitialized);
        }

        // Admin kendi adresini admin olarak kaydederken yetki vermelidir
        admin.require_auth();

        instance.set(&ADMIN_KEY, &admin);
        instance.set(&TOTAL_GM_KEY, &0u64);
        instance.set(&TOTAL_GN_KEY, &0u64);

        Ok(())
    }

    // gm(env, user) — kullanıcının GM sayacını ve toplam GM sayacını arttırır
    pub fn gm(env: Env, user: Address) -> Result<(), ContractError> {
        ensure_initialized(&env)?;

        // Kullanıcı kendi adına işlem yaptığı için yetki vermelidir
        user.require_auth();

        let instance = env.storage().instance();

        let mut stats = read_user_stats(&env, &user);
        stats.gm = stats.gm.saturating_add(1);
        write_user_stats(&env, &user, &stats);

        let current_total: u64 = instance.get(&TOTAL_GM_KEY).unwrap_or(0);
        let new_total = current_total.saturating_add(1);
        instance.set(&TOTAL_GM_KEY, &new_total);

        Ok(())
    }

    // gn(env, user) — kullanıcının GN sayacını ve toplam GN sayacını arttırır
    pub fn gn(env: Env, user: Address) -> Result<(), ContractError> {
        ensure_initialized(&env)?;

        // Kullanıcı kendi adına işlem yaptığı için yetki vermelidir
        user.require_auth();

        let instance = env.storage().instance();

        let mut stats = read_user_stats(&env, &user);
        stats.gn = stats.gn.saturating_add(1);
        write_user_stats(&env, &user, &stats);

        let current_total: u64 = instance.get(&TOTAL_GN_KEY).unwrap_or(0);
        let new_total = current_total.saturating_add(1);
        instance.set(&TOTAL_GN_KEY, &new_total);

        Ok(())
    }

    // get_total_gm(env) -> u64 — toplam GM sayısını döner
    pub fn get_total_gm(env: Env) -> Result<u64, ContractError> {
        ensure_initialized(&env)?;

        let instance = env.storage().instance();
        let current_total: u64 = instance.get(&TOTAL_GM_KEY).unwrap_or(0);
        Ok(current_total)
    }

    // get_total_gn(env) -> u64 — toplam GN sayısını döner
    pub fn get_total_gn(env: Env) -> Result<u64, ContractError> {
        ensure_initialized(&env)?;

        let instance = env.storage().instance();
        let current_total: u64 = instance.get(&TOTAL_GN_KEY).unwrap_or(0);
        Ok(current_total)
    }

    // get_user_stats(env, user) -> (u64, u64) — kullanıcının GM/GN sayaçlarını döner
    pub fn get_user_stats(env: Env, user: Address) -> Result<(u64, u64), ContractError> {
        ensure_initialized(&env)?;

        let stats = read_user_stats(&env, &user);
        Ok((stats.gm, stats.gn))
    }
}

