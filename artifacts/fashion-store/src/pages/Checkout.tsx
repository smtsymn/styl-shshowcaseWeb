import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/contexts/CartContext";
import {
  ChevronLeft, ChevronRight, Check, ShoppingBag,
  CreditCard, MapPin, Package, Lock, AlertCircle
} from "lucide-react";

/* ─── types ─── */
interface ShippingForm {
  firstName: string; lastName: string; email: string; phone: string;
  address: string; city: string; district: string; zip: string;
  saveAddress: boolean;
}
interface PaymentForm {
  cardNumber: string; cardHolder: string; expiry: string; cvv: string;
}

const STEPS = [
  { id: 1, label: "Sepet", icon: ShoppingBag },
  { id: 2, label: "Teslimat", icon: MapPin },
  { id: 3, label: "Ödeme", icon: CreditCard },
  { id: 4, label: "Onay", icon: Package },
];

const EMPTY_SHIPPING: ShippingForm = {
  firstName: "", lastName: "", email: "", phone: "",
  address: "", city: "", district: "", zip: "", saveAddress: false,
};
const EMPTY_PAYMENT: PaymentForm = { cardNumber: "", cardHolder: "", expiry: "", cvv: "" };

function formatCardNumber(v: string) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}
function formatExpiry(v: string) {
  const digits = v.replace(/\D/g, "").slice(0, 4);
  return digits.length >= 3 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

function generateOrderId() {
  return `NR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

/* ─── Field component ─── */
function Field({
  label, value, onChange, placeholder, type = "text", error,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/50">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`bg-transparent border px-4 py-3 font-sans text-sm focus:outline-none transition-colors placeholder:text-foreground/20 ${
          error ? "border-[#8B1A1A]" : "border-border/35 focus:border-foreground/60 hover:border-foreground/40"
        }`}
      />
      {error && <p className="font-sans text-[10px] text-[#8B1A1A] tracking-wide">{error}</p>}
    </div>
  );
}

/* ─── Step 1: Cart Review ─── */
function StepCart({ onNext }: { onNext: () => void }) {
  const { items, total, removeFromCart, updateQty } = useCart();
  return (
    <div>
      <h2 className="font-serif text-2xl uppercase tracking-widest mb-8">Sepetiniz</h2>
      {items.length === 0 ? (
        <div className="py-20 text-center">
          <ShoppingBag className="w-10 h-10 text-foreground/15 mx-auto mb-4" />
          <p className="font-sans text-xs tracking-widest uppercase text-foreground/30">Sepetiniz boş</p>
          <Link href="/products" className="inline-block mt-6 font-sans text-[10px] tracking-widest uppercase border-b border-foreground/40 pb-px hover:border-foreground transition-colors">
            Alışverişe Devam
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col divide-y divide-border/20">
            {items.map((item) => (
              <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-5 py-5">
                <Link href={`/products/${item.id}`}>
                  <div className="w-20 h-24 overflow-hidden bg-secondary/20 shrink-0">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                </Link>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <p className="font-serif text-base tracking-wide">{item.name}</p>
                    <p className="font-sans text-[10px] tracking-widest uppercase text-foreground/35 mt-0.5">
                      {item.size} · {item.color}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center border border-border/30">
                      <button onClick={() => updateQty(item.id, item.size, item.color, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center text-foreground/40 hover:text-foreground transition-colors text-lg leading-none">−</button>
                      <span className="w-8 text-center font-sans text-sm">{item.quantity}</span>
                      <button onClick={() => updateQty(item.id, item.size, item.color, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center text-foreground/40 hover:text-foreground transition-colors text-lg leading-none">+</button>
                    </div>
                    <div className="flex items-center gap-5">
                      <span className="font-sans text-sm">₺{(item.price * 30 * item.quantity).toLocaleString("tr-TR")}</span>
                      <button onClick={() => removeFromCart(item.id, item.size, item.color)} className="font-sans text-[10px] tracking-widest uppercase text-foreground/30 hover:text-foreground transition-colors">Kaldır</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Coupon */}
          <div className="mt-6 flex gap-2">
            <input placeholder="Promosyon kodu" className="flex-1 bg-transparent border border-border/30 px-4 py-2.5 font-sans text-sm focus:outline-none focus:border-foreground/50 placeholder:text-foreground/20" />
            <button className="border border-foreground/30 px-5 py-2.5 font-sans text-[10px] tracking-widest uppercase hover:border-foreground transition-colors">Uygula</button>
          </div>

          {/* Summary */}
          <div className="mt-6 flex flex-col gap-2 pt-6 border-t border-border/20">
            <div className="flex justify-between font-sans text-xs text-foreground/45">
              <span>Ara Toplam</span>
              <span>₺{(total * 30).toLocaleString("tr-TR")}</span>
            </div>
            <div className="flex justify-between font-sans text-xs text-foreground/45">
              <span>Kargo</span>
              <span className="text-[#C8B89A]">Ücretsiz</span>
            </div>
            <div className="flex justify-between font-serif text-lg mt-2 pt-4 border-t border-border/20">
              <span>Toplam</span>
              <span>₺{(total * 30).toLocaleString("tr-TR")}</span>
            </div>
          </div>

          <button onClick={onNext} className="w-full mt-8 bg-foreground text-background py-4 font-sans text-xs uppercase tracking-[0.3em] hover:bg-foreground/80 transition-colors flex items-center justify-center gap-2">
            Teslimat Bilgileri <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  );
}

/* ─── Step 2: Shipping ─── */
function StepShipping({ form, setForm, onNext, onBack }: {
  form: ShippingForm; setForm: (f: ShippingForm) => void;
  onNext: () => void; onBack: () => void;
}) {
  const [errors, setErrors] = useState<Partial<ShippingForm>>({});
  const set = (key: keyof ShippingForm) => (v: string) => setForm({ ...form, [key]: v });

  const validate = () => {
    const e: Partial<ShippingForm> = {};
    if (!form.firstName) e.firstName = "Zorunlu alan";
    if (!form.lastName) e.lastName = "Zorunlu alan";
    if (!form.email || !form.email.includes("@")) e.email = "Geçerli e-posta giriniz";
    if (!form.phone || form.phone.replace(/\D/g, "").length < 10) e.phone = "Geçerli telefon giriniz";
    if (!form.address) e.address = "Zorunlu alan";
    if (!form.city) e.city = "Zorunlu alan";
    if (!form.district) e.district = "Zorunlu alan";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <div>
      <h2 className="font-serif text-2xl uppercase tracking-widest mb-8">Teslimat Bilgileri</h2>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Field label="Ad" value={form.firstName} onChange={set("firstName")} error={errors.firstName as string} />
        <Field label="Soyad" value={form.lastName} onChange={set("lastName")} error={errors.lastName as string} />
      </div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Field label="E-posta" type="email" value={form.email} onChange={set("email")} error={errors.email as string} />
        <Field label="Telefon" value={form.phone} onChange={(v) => set("phone")(v.replace(/[^0-9+ ]/g, "").slice(0, 14))} placeholder="+90 555 000 00 00" error={errors.phone as string} />
      </div>
      <div className="mb-4">
        <Field label="Adres" value={form.address} onChange={set("address")} placeholder="Mahalle, sokak, bina no, daire" error={errors.address as string} />
      </div>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Field label="İlçe" value={form.district} onChange={set("district")} error={errors.district as string} />
        <Field label="Şehir" value={form.city} onChange={set("city")} error={errors.city as string} />
        <Field label="Posta Kodu" value={form.zip} onChange={set("zip")} />
      </div>

      {/* Shipping options */}
      <div className="mb-8">
        <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/50 mb-3">Kargo Seçeneği</p>
        <div className="flex flex-col gap-2">
          {[
            { id: "standard", label: "Standart Kargo", sub: "3-5 iş günü", price: "Ücretsiz" },
            { id: "express", label: "Hızlı Kargo", sub: "1-2 iş günü", price: "₺49,90" },
            { id: "sameday", label: "Aynı Gün Teslimat", sub: "Bugün — İstanbul içi", price: "₺119,90" },
          ].map((opt) => (
            <label key={opt.id} className="flex items-center justify-between p-4 border border-border/30 cursor-pointer hover:border-foreground/40 transition-colors has-[:checked]:border-foreground">
              <div className="flex items-center gap-3">
                <input type="radio" name="shipping" value={opt.id} defaultChecked={opt.id === "standard"} className="w-3.5 h-3.5 accent-foreground" />
                <div>
                  <p className="font-sans text-sm tracking-wide">{opt.label}</p>
                  <p className="font-sans text-[10px] text-foreground/35 tracking-wide">{opt.sub}</p>
                </div>
              </div>
              <span className={`font-sans text-sm ${opt.price === "Ücretsiz" ? "text-[#C8B89A]" : ""}`}>{opt.price}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="flex items-center gap-2 border border-border/35 px-6 py-4 font-sans text-xs uppercase tracking-widest hover:border-foreground/50 transition-colors">
          <ChevronLeft className="w-4 h-4" />Geri
        </button>
        <button onClick={() => { if (validate()) onNext(); }} className="flex-1 bg-foreground text-background py-4 font-sans text-xs uppercase tracking-[0.3em] hover:bg-foreground/80 transition-colors flex items-center justify-center gap-2">
          Ödeme Adımı <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ─── Step 3: Payment ─── */
function StepPayment({ form, setForm, shipping, cartTotal, onNext, onBack, setOrderId }: {
  form: PaymentForm; setForm: (f: PaymentForm) => void;
  shipping: ShippingForm; cartTotal: number;
  onNext: () => void; onBack: () => void;
  setOrderId: (id: string) => void;
}) {
  const [errors, setErrors] = useState<Partial<PaymentForm>>({});
  const [processing, setProcessing] = useState(false);
  const set = (key: keyof PaymentForm) => (v: string) => setForm({ ...form, [key]: v });

  const validate = () => {
    const e: Partial<PaymentForm> = {};
    const digits = form.cardNumber.replace(/\s/g, "");
    if (digits.length < 16) e.cardNumber = "Geçerli kart numarası giriniz";
    if (!form.cardHolder) e.cardHolder = "Zorunlu alan";
    if (!form.expiry || form.expiry.length < 5) e.expiry = "AA/YY formatında giriniz";
    if (!form.cvv || form.cvv.length < 3) e.cvv = "Geçerli CVV giriniz";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = () => {
    if (!validate()) return;
    setProcessing(true);
    const oid = generateOrderId();
    setOrderId(oid);
    setTimeout(() => { setProcessing(false); onNext(); }, 2200);
  };

  return (
    <div>
      <h2 className="font-serif text-2xl uppercase tracking-widest mb-2">Ödeme</h2>
      <p className="font-sans text-xs text-foreground/35 tracking-widest mb-8 flex items-center gap-1.5">
        <Lock className="w-3 h-3" />256-bit SSL ile güvenli ödeme
      </p>

      {/* Card type icons */}
      <div className="flex gap-2 mb-6">
        {["VISA","MC","AMEX","Troy"].map((brand) => (
          <div key={brand} className="border border-border/25 px-2.5 py-1.5 font-sans text-[9px] tracking-widest text-foreground/35">{brand}</div>
        ))}
      </div>

      <div className="mb-4">
        <Field label="Kart Numarası" value={form.cardNumber}
          onChange={(v) => set("cardNumber")(formatCardNumber(v))}
          placeholder="0000 0000 0000 0000" error={errors.cardNumber} />
      </div>
      <div className="mb-4">
        <Field label="Kart Üzerindeki İsim" value={form.cardHolder}
          onChange={(v) => set("cardHolder")(v.toUpperCase())}
          placeholder="AD SOYAD" error={errors.cardHolder} />
      </div>
      <div className="grid grid-cols-2 gap-4 mb-8">
        <Field label="Son Kullanma" value={form.expiry}
          onChange={(v) => set("expiry")(formatExpiry(v))}
          placeholder="AA/YY" error={errors.expiry} />
        <Field label="CVV" value={form.cvv}
          onChange={(v) => set("cvv")(v.replace(/\D/g, "").slice(0, 4))}
          placeholder="• • • •" error={errors.cvv} />
      </div>

      {/* Order summary */}
      <div className="border border-border/20 p-5 mb-8">
        <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/40 mb-3">Sipariş Özeti</p>
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-sans text-xs text-foreground/50">
            <span>Ürünler</span><span>₺{(cartTotal * 30).toLocaleString("tr-TR")}</span>
          </div>
          <div className="flex justify-between font-sans text-xs text-foreground/50">
            <span>Kargo</span><span className="text-[#C8B89A]">Ücretsiz</span>
          </div>
          <div className="flex justify-between font-sans text-xs text-foreground/50">
            <span>Teslimat</span>
            <span>{shipping.city || "—"}{shipping.district ? `, ${shipping.district}` : ""}</span>
          </div>
        </div>
        <div className="flex justify-between font-serif text-lg mt-3 pt-3 border-t border-border/20">
          <span>Toplam</span>
          <span>₺{(cartTotal * 30).toLocaleString("tr-TR")}</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="flex items-center gap-2 border border-border/35 px-6 py-4 font-sans text-xs uppercase tracking-widest hover:border-foreground/50 transition-colors">
          <ChevronLeft className="w-4 h-4" />Geri
        </button>
        <motion.button
          onClick={handlePay}
          disabled={processing}
          whileTap={{ scale: 0.98 }}
          className="flex-1 bg-foreground text-background py-4 font-sans text-xs uppercase tracking-[0.3em] hover:bg-foreground/80 transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {processing ? (
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              className="w-4 h-4 border-2 border-background/40 border-t-background rounded-full"
            />
          ) : (
            <><Lock className="w-3.5 h-3.5" />₺{(cartTotal * 30).toLocaleString("tr-TR")} Öde</>
          )}
        </motion.button>
      </div>
      <p className="font-sans text-[9px] tracking-widest uppercase text-foreground/20 text-center mt-3">
        Ödemeniz 3D Secure ile korunmaktadır
      </p>
    </div>
  );
}

/* ─── Step 4: Confirmation ─── */
function StepConfirmation({ orderId, shipping, cartTotal }: {
  orderId: string; shipping: ShippingForm; cartTotal: number;
}) {
  const { clearCart } = useCart();
  useState(() => { clearCart(); });

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="text-center py-10"
    >
      {/* Animated check */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
        className="w-20 h-20 rounded-full border-2 border-[#C8B89A] flex items-center justify-center mx-auto mb-8"
      >
        <motion.div initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.5 }}>
          <Check className="w-8 h-8 text-[#C8B89A]" />
        </motion.div>
      </motion.div>

      <p className="font-sans text-[10px] tracking-[0.5em] uppercase text-[#C8B89A] mb-3">Siparişiniz Alındı</p>
      <h2 className="font-serif text-4xl uppercase tracking-widest mb-2">Teşekkürler{shipping.firstName ? `, ${shipping.firstName}` : ""}</h2>
      <p className="font-sans text-sm text-foreground/40 tracking-wide mb-8">Siparişiniz başarıyla oluşturuldu</p>

      <div className="inline-block border border-border/30 px-8 py-4 mb-8">
        <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-foreground/30 mb-1.5">Sipariş Numarası</p>
        <p className="font-serif text-xl tracking-widest text-[#C8B89A]">{orderId}</p>
      </div>

      <div className="max-w-sm mx-auto flex flex-col gap-2 text-left border border-border/20 p-6 mb-10">
        {[
          { label: "Alıcı", value: `${shipping.firstName} ${shipping.lastName}` },
          { label: "E-posta", value: shipping.email },
          { label: "Teslimat", value: `${shipping.address}, ${shipping.district}, ${shipping.city}` },
          { label: "Tahmini Teslim", value: "3-5 iş günü" },
          { label: "Tutar", value: `₺${(cartTotal * 30).toLocaleString("tr-TR")}` },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4 py-1.5 border-b border-border/15 last:border-0">
            <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-foreground/35">{label}</span>
            <span className="font-sans text-xs text-foreground/70 text-right">{value || "—"}</span>
          </div>
        ))}
      </div>

      <p className="font-sans text-xs text-foreground/30 mb-8">Onay e-postası <span className="text-foreground/55">{shipping.email}</span> adresine gönderildi</p>

      <div className="flex gap-3 justify-center">
        <Link href="/" className="border border-border/35 px-8 py-4 font-sans text-xs uppercase tracking-widest hover:border-foreground/50 transition-colors">
          Anasayfa
        </Link>
        <Link href="/products" className="bg-foreground text-background px-8 py-4 font-sans text-xs uppercase tracking-[0.3em] hover:bg-foreground/80 transition-colors">
          Alışverişe Devam
        </Link>
      </div>
    </motion.div>
  );
}

/* ─── Main Checkout page ─── */
export default function Checkout() {
  const [step, setStep] = useState(1);
  const [shipping, setShipping] = useState<ShippingForm>(EMPTY_SHIPPING);
  const [payment, setPayment] = useState<PaymentForm>(EMPTY_PAYMENT);
  const [orderId, setOrderId] = useState("");
  const { total } = useCart();

  const next = () => setStep((s) => Math.min(s + 1, 4));
  const back = () => setStep((s) => Math.max(s - 1, 1));

  return (
    <div className="min-h-screen bg-background pt-24">
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Logo */}
        <Link href="/" className="block text-center font-serif text-2xl tracking-[0.5em] uppercase mb-12">NOIR</Link>

        {/* Step indicator */}
        {step < 4 && (
          <div className="flex items-center justify-center mb-12">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <div className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${step >= s.id ? "opacity-100" : "opacity-30"}`}>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-500 ${
                    step > s.id ? "bg-foreground border-foreground" : step === s.id ? "border-foreground" : "border-border/30"
                  }`}>
                    {step > s.id
                      ? <Check className="w-4 h-4 text-background" />
                      : <s.icon className="w-4 h-4" />
                    }
                  </div>
                  <span className="font-sans text-[9px] tracking-[0.3em] uppercase text-foreground/50">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-12 md:w-20 h-px mx-3 mb-4 transition-all duration-500 ${step > s.id ? "bg-foreground" : "bg-border/30"}`} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 1 && <StepCart onNext={next} />}
            {step === 2 && <StepShipping form={shipping} setForm={setShipping} onNext={next} onBack={back} />}
            {step === 3 && (
              <StepPayment
                form={payment} setForm={setPayment}
                shipping={shipping} cartTotal={total}
                onNext={next} onBack={back} setOrderId={setOrderId}
              />
            )}
            {step === 4 && <StepConfirmation orderId={orderId} shipping={shipping} cartTotal={total} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
