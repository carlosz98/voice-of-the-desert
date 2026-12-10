import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { useLang } from "../../lib/i18n.jsx";

// 🆕 Visitors (not signed in) can only look. Anything that sends or saves
// (messages, dedications, the letter, comments, uploads, requests, chat)
// shows this card instead, with buttons to sign in or make a free account.
export default function SignInNeeded({ title, text, icon: Icon = Lock, hash = "", className = "" }) {
  const { t } = useLang();
  const { pathname } = useLocation();
  const back = encodeURIComponent(pathname + hash);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center gap-4 rounded-[22px] bg-cream p-8 text-center shadow-[0_24px_60px_rgba(43,29,23,0.1)] sm:p-10 ${className}`}
    >
      <span className="grid h-14 w-14 place-items-center rounded-full bg-gold/25 text-ochre"><Icon aria-hidden className="h-7 w-7" /></span>
      <strong className="font-display text-2xl font-semibold text-umber">{t(title)}</strong>
      {text && <p className="max-w-[460px] text-[17px] leading-relaxed text-loam">{t(text)}</p>}
      <div className="flex flex-wrap justify-center gap-2.5">
        <Link to={`/cuenta?volver=${back}`} className="pill-dark min-h-[52px] px-6 text-base">{t("Sign in")}</Link>
        <Link to={`/cuenta?nueva=1&volver=${back}`} className="pill min-h-[52px] border border-dune bg-bone px-6 text-base font-semibold text-umber hover:border-umber">{t("Create an account")}</Link>
      </div>
    </motion.div>
  );
}
