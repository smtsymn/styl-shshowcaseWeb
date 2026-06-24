import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, User, Mail, Lock, Eye, EyeOff, Heart, Package,
  Settings, ChevronRight, LogOut, ShoppingBag, Bell, Shield,
} from "lucide-react";

/* ─── Types ─── */
interface UserProfile {
  name: string;
  email: string;
  avatar: string;
}

type Panel = "main" | "login" | "register" | "settings" | "orders" | "wishlist";

const STORAGE_KEY = "noir_profile_v1";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/* ─── Avatar ─── */
function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  return (
    <div
      className="rounded-full bg-white/10 flex items-center justify-center font-serif text-white/80 border border-white/15 shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {getInitials(name)}
    </div>
  );
}

/* ─── Input field ─── */
function Field({
  label, type = "text", value, onChange, placeholder, error,
}: {
  label: string; type?: string; value: string;
  onChange: (v: string) => void; placeholder?: string; error?: string;
}) {
  const [show, setShow] = useState(false);
  const isPass = type === "password";
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-sans text-[10px] tracking-[0.3em] uppercase text-white/40">{label}</label>
      <div className="relative">
        <input
          type={isPass && show ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full bg-white/4 border px-3 py-2.5 font-sans text-sm text-white placeholder:text-white/20 focus:outline-none transition-colors ${
            error ? "border-red-500/50 focus:border-red-400" : "border-white/12 focus:border-white/35"
          } ${isPass ? "pr-10" : ""}`}
        />
        {isPass && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {error && <p className="font-sans text-[10px] text-red-400">{error}</p>}
    </div>
  );
}

/* ─── Login panel ─── */
function LoginPanel({ onSuccess, onSwitch }: { onSuccess: (p: UserProfile) => void; onSwitch: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email.includes("@")) e.email = "Geçerli bir e-posta girin";
    if (password.length < 6) e.password = "Şifre en az 6 karakter olmalı";
    return e;
  };

  const submit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    const name = email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    onSuccess({ name, email, avatar: "" });
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-xl tracking-widest mb-1">Giriş Yap</h2>
        <p className="font-sans text-[10px] text-white/30 tracking-wide uppercase">NOIR hesabına erişin</p>
      </div>
      <Field label="E-Posta" type="email" value={email} onChange={setEmail} placeholder="ornek@email.com" error={errors.email} />
      <Field label="Şifre" type="password" value={password} onChange={setPassword} placeholder="••••••••" error={errors.password} />
      <button
        onClick={submit}
        disabled={loading}
        className="w-full bg-white text-black py-3 font-sans text-[10px] tracking-[0.3em] uppercase hover:bg-white/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}>
            <Settings className="w-3.5 h-3.5" />
          </motion.div>
        ) : "Giriş Yap"}
      </button>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-white/8" />
        <span className="font-sans text-[9px] uppercase tracking-widest text-white/20">veya</span>
        <div className="flex-1 h-px bg-white/8" />
      </div>
      <button
        onClick={onSwitch}
        className="w-full border border-white/15 py-2.5 font-sans text-[10px] tracking-[0.3em] uppercase text-white/50 hover:text-white hover:border-white/35 transition-colors"
      >
        Hesap Oluştur
      </button>
      <p className="font-sans text-[9px] text-center text-white/20 tracking-wide">
        Devam ederek{" "}
        <span className="underline cursor-pointer hover:text-white/40 transition-colors">Gizlilik Politikası</span>
        {"'nı kabul etmiş olursunuz"}
      </p>
    </div>
  );
}

/* ─── Register panel ─── */
function RegisterPanel({ onSuccess, onSwitch }: { onSuccess: (p: UserProfile) => void; onSwitch: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Ad en az 2 karakter olmalı";
    if (!email.includes("@")) e.email = "Geçerli bir e-posta girin";
    if (password.length < 8) e.password = "Şifre en az 8 karakter olmalı";
    if (password !== confirm) e.confirm = "Şifreler eşleşmiyor";
    return e;
  };

  const submit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    onSuccess({ name: name.trim(), email, avatar: "" });
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-serif text-xl tracking-widest mb-1">Hesap Oluştur</h2>
        <p className="font-sans text-[10px] text-white/30 tracking-wide uppercase">NOIR ailesine katılın</p>
      </div>
      <Field label="Ad Soyad" value={name} onChange={setName} placeholder="Adınız Soyadınız" error={errors.name} />
      <Field label="E-Posta" type="email" value={email} onChange={setEmail} placeholder="ornek@email.com" error={errors.email} />
      <Field label="Şifre" type="password" value={password} onChange={setPassword} placeholder="En az 8 karakter" error={errors.password} />
      <Field label="Şifre Tekrar" type="password" value={confirm} onChange={setConfirm} placeholder="Şifrenizi tekrar girin" error={errors.confirm} />
      <button
        onClick={submit}
        disabled={loading}
        className="w-full bg-white text-black py-3 font-sans text-[10px] tracking-[0.3em] uppercase hover:bg-white/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}>
            <Settings className="w-3.5 h-3.5" />
          </motion.div>
        ) : "Hesap Oluştur"}
      </button>
      <button
        onClick={onSwitch}
        className="font-sans text-[10px] text-center text-white/30 hover:text-white/60 transition-colors tracking-wide uppercase"
      >
        Zaten hesabım var →
      </button>
    </div>
  );
}

/* ─── Settings panel ─── */
function SettingsPanel({ profile, onSave }: { profile: UserProfile; onSave: (p: UserProfile) => void }) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({ campaigns: true, orders: true, newArrivals: false });

  const save = () => {
    onSave({ ...profile, name, email });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      <h2 className="font-serif text-lg tracking-widest">Hesap Ayarları</h2>

      {/* Profile */}
      <div className="flex flex-col gap-4">
        <p className="font-sans text-[9px] tracking-[0.4em] uppercase text-white/25 border-b border-white/8 pb-2">Profil Bilgileri</p>
        <Field label="Ad Soyad" value={name} onChange={setName} />
        <Field label="E-Posta" type="email" value={email} onChange={setEmail} />
        <button
          onClick={save}
          className="self-start border border-white/20 px-5 py-2 font-sans text-[10px] tracking-[0.3em] uppercase text-white/60 hover:text-white hover:border-white/45 transition-colors"
        >
          {saved ? "✓ Kaydedildi" : "Kaydet"}
        </button>
      </div>

      {/* Notifications */}
      <div className="flex flex-col gap-3">
        <p className="font-sans text-[9px] tracking-[0.4em] uppercase text-white/25 border-b border-white/8 pb-2">Bildirimler</p>
        {([
          { key: "campaigns", label: "Kampanya ve indirimler" },
          { key: "orders", label: "Sipariş güncellemeleri" },
          { key: "newArrivals", label: "Yeni koleksiyonlar" },
        ] as const).map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between">
            <span className="font-sans text-sm text-white/60">{label}</span>
            <button
              onClick={() => setNotifications((n) => ({ ...n, [key]: !n[key] }))}
              className={`w-10 h-5 rounded-full transition-colors relative ${notifications[key] ? "bg-white/80" : "bg-white/15"}`}
            >
              <motion.div
                animate={{ x: notifications[key] ? 20 : 2 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="absolute top-0.5 w-4 h-4 rounded-full bg-black"
              />
            </button>
          </div>
        ))}
      </div>

      {/* Security */}
      <div className="flex flex-col gap-3">
        <p className="font-sans text-[9px] tracking-[0.4em] uppercase text-white/25 border-b border-white/8 pb-2">Güvenlik</p>
        <button className="flex items-center justify-between py-2 text-white/50 hover:text-white transition-colors group">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span className="font-sans text-sm">Şifre Değiştir</span>
          </div>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
        <button className="flex items-center justify-between py-2 text-white/50 hover:text-white transition-colors group">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            <span className="font-sans text-sm">İki Adımlı Doğrulama</span>
          </div>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}

/* ─── Orders panel ─── */
function OrdersPanel() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-serif text-lg tracking-widest">Siparişlerim</h2>
      <div className="py-16 flex flex-col items-center gap-4 text-center">
        <Package className="w-10 h-10 text-white/10" />
        <div>
          <p className="font-sans text-[10px] uppercase tracking-widest text-white/25 mb-1">Henüz siparişiniz yok</p>
          <p className="font-sans text-[11px] text-white/15">İlk alışverişinizi yapın</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Wishlist panel ─── */
function WishlistPanel() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-serif text-lg tracking-widest">Favorilerim</h2>
      <div className="py-16 flex flex-col items-center gap-4 text-center">
        <Heart className="w-10 h-10 text-white/10" />
        <div>
          <p className="font-sans text-[10px] uppercase tracking-widest text-white/25 mb-1">Favori listeniz boş</p>
          <p className="font-sans text-[11px] text-white/15">Ürünlere kalp ikonuna tıklayarak ekleyin</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Logged-in main panel ─── */
function ProfileMain({ profile, onNavigate, onLogout }: {
  profile: UserProfile;
  onNavigate: (p: Panel) => void;
  onLogout: () => void;
}) {
  const menuItems = [
    { icon: Package, label: "Siparişlerim", panel: "orders" as Panel },
    { icon: Heart, label: "Favorilerim", panel: "wishlist" as Panel },
    { icon: ShoppingBag, label: "İade & Değişim", panel: null },
    { icon: Settings, label: "Hesap Ayarları", panel: "settings" as Panel },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Profile header */}
      <div className="flex items-center gap-4 p-4 bg-white/4 border border-white/8">
        <Avatar name={profile.name} size={52} />
        <div>
          <p className="font-serif text-base text-white">{profile.name}</p>
          <p className="font-sans text-[11px] text-white/35">{profile.email}</p>
        </div>
      </div>

      {/* Menu items */}
      <div className="flex flex-col">
        {menuItems.map(({ icon: Icon, label, panel }) => (
          <button
            key={label}
            onClick={() => panel && onNavigate(panel)}
            className="flex items-center justify-between py-3.5 border-b border-white/8 text-white/60 hover:text-white transition-colors group"
          >
            <div className="flex items-center gap-3">
              <Icon className="w-4 h-4" />
              <span className="font-sans text-sm tracking-wide">{label}</span>
            </div>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform opacity-40 group-hover:opacity-100" />
          </button>
        ))}
      </div>

      {/* NOIR badge */}
      <div className="bg-gradient-to-r from-white/5 to-white/3 border border-white/10 p-4 text-center">
        <p className="font-serif text-xs tracking-[0.4em] uppercase text-[#C8B89A] mb-1">NOIR ÜYESİ</p>
        <p className="font-sans text-[10px] text-white/25">Özel indirimler ve erken erişim ayrıcalıklarından yararlanın</p>
      </div>

      {/* Logout */}
      <button
        onClick={onLogout}
        className="flex items-center gap-2 text-white/25 hover:text-white/60 transition-colors font-sans text-[10px] tracking-[0.25em] uppercase"
      >
        <LogOut className="w-3.5 h-3.5" />
        Çıkış Yap
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN DRAWER COMPONENT
───────────────────────────────────────────── */
interface ProfileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ProfileDrawer({ open, onClose }: ProfileDrawerProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [panel, setPanel] = useState<Panel>("main");

  /* Persist profile */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setProfile(JSON.parse(raw));
    } catch {}
  }, []);

  const saveProfile = (p: UserProfile | null) => {
    setProfile(p);
    if (p) localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    else localStorage.removeItem(STORAGE_KEY);
  };

  const handleLogin = (p: UserProfile) => {
    saveProfile(p);
    setPanel("main");
  };

  const handleLogout = () => {
    saveProfile(null);
    setPanel("login");
  };

  /* Reset panel when drawer opens */
  useEffect(() => {
    if (open) setPanel(profile ? "main" : "login");
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const showBack = panel !== "main" && panel !== "login" && panel !== "register";

  const panelTitle: Record<Panel, string> = {
    main: "", login: "Giriş", register: "Kayıt",
    settings: "Ayarlar", orders: "Siparişler", wishlist: "Favoriler",
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="fixed top-0 right-0 h-full w-full max-w-sm bg-[#080808] border-l border-white/8 z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/8 shrink-0">
              <div className="flex items-center gap-3">
                {showBack && (
                  <button
                    onClick={() => setPanel(profile ? "main" : "login")}
                    className="text-white/40 hover:text-white transition-colors mr-1"
                  >
                    ←
                  </button>
                )}
                <span className="font-serif text-sm uppercase tracking-[0.25em]">
                  {panelTitle[panel] || "Profilim"}
                </span>
              </div>
              <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={panel}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                >
                  {panel === "login" && (
                    <LoginPanel onSuccess={handleLogin} onSwitch={() => setPanel("register")} />
                  )}
                  {panel === "register" && (
                    <RegisterPanel onSuccess={handleLogin} onSwitch={() => setPanel("login")} />
                  )}
                  {panel === "main" && profile && (
                    <ProfileMain profile={profile} onNavigate={setPanel} onLogout={handleLogout} />
                  )}
                  {panel === "settings" && profile && (
                    <SettingsPanel profile={profile} onSave={(p) => saveProfile(p)} />
                  )}
                  {panel === "orders" && <OrdersPanel />}
                  {panel === "wishlist" && <WishlistPanel />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer branding */}
            <div className="px-6 py-4 border-t border-white/6 shrink-0">
              <p className="font-serif text-[10px] tracking-[0.5em] uppercase text-white/10 text-center">N O I R</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ─── Trigger button for Navbar ─── */
export function ProfileButton() {
  const [open, setOpen] = useState(false);

  const profileStr = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
  const [hasProfile, setHasProfile] = useState(!!profileStr);

  useEffect(() => {
    const check = () => setHasProfile(!!localStorage.getItem(STORAGE_KEY));
    window.addEventListener("storage", check);
    check();
    return () => window.removeEventListener("storage", check);
  }, [open]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative text-foreground/70 hover:text-foreground transition-colors duration-200"
        title="Profil"
      >
        {hasProfile ? (
          <div className="w-6 h-6 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
            <User className="w-3 h-3" />
          </div>
        ) : (
          <User className="w-5 h-5" />
        )}
      </button>
      <ProfileDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}
