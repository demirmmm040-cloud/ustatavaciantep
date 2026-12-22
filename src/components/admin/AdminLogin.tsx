import { ArrowLeft, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { ADMIN_EMAIL } from '../../lib/firebase';
import { ASSETS, BUSINESS } from '../../data/restaurant';

interface AdminLoginProps {
  signingIn: boolean;
  error: string | null;
  onSignIn: () => void;
  onGoHome: () => void;
}

export function AdminLogin({
  signingIn,
  error,
  onSignIn,
  onGoHome,
}: AdminLoginProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#12110F] px-4 py-10 text-[#FAF7F0]">
      <div className="w-full max-w-md rounded-2xl border border-[#F2C21A]/25 bg-[#1B1916] p-7 shadow-2xl sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-md">
            <img
              src={ASSETS.logo}
              alt={`${BUSINESS.name} Logo`}
              className="h-full w-full object-contain"
            />
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#FAF7F0]">
            Yönetim Paneli Girişi
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#BDB4A5]">
            {BUSINESS.name} menü, fiyat, kategori ve fotoğraf yönetimi yalnızca
            yetkili Google hesabı ile kullanılabilir.
          </p>
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-[#F2C21A]/25 bg-[#26231E] px-4 py-3 text-xs leading-relaxed text-[#FAF7F0]/90">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[#F2C21A]"
            aria-hidden="true"
          />
          <span>
            Erişim güvenliği veritabanı kurallarıyla korunur. Yalnızca{' '}
            <strong className="text-[#F2C21A]">{ADMIN_EMAIL}</strong> hesabı
            giriş yapabilir.
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-400/40 bg-red-950/60 px-4 py-3 text-sm text-red-100"
          >
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onSignIn}
          disabled={signingIn}
          className="mt-6 flex min-h-[50px] w-full items-center justify-center gap-3 rounded-lg bg-[#F2C21A] px-5 py-3 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#DCA90A] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {signingIn ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Google&apos;a Yönlendiriliyor...</span>
            </>
          ) : (
            <>
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#12110F"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>Google ile Giriş Yap</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="mt-4 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg text-sm font-medium text-[#BDB4A5] transition-colors hover:text-[#F2C21A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Ana Sayfaya Dön</span>
        </button>
      </div>
    </div>
  );
}
