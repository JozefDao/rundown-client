"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type FormValues = {
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
  favoriteSport: string;
  acceptTerms: boolean;
};

type FormErrors = Partial<{
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
  favoriteSport: string;
  acceptTerms: string;
  general: string;
}>;

const initialValues: FormValues = {
  name: "",
  email: "",
  password: "",
  passwordConfirm: "",
  favoriteSport: "",
  acceptTerms: false,
};

export default function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const target = e.target as HTMLInputElement | HTMLSelectElement;
    const name = target.name;
    const value = target.value;

    const isCheckbox =
      target instanceof HTMLInputElement && target.type === "checkbox";

    setValues((prev) => ({
      ...prev,
      [name]: isCheckbox
        ? (target as HTMLInputElement).checked
        : value,
    }));

    setErrors((prev) => ({ ...prev, [name]: undefined, general: undefined }));
    setSuccessMsg(null);
  }

  function validate(v: FormValues): FormErrors {
    const newErrors: FormErrors = {};

    if (!v.name.trim()) {
      newErrors.name = "Meno je povinné.";
    } else if (v.name.trim().length < 3) {
      newErrors.name = "Meno musí mať aspoň 3 znaky.";
    }

    if (!v.email.trim()) {
      newErrors.email = "Email je povinný.";
    } else if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) {
      newErrors.email = "Zadaj platný email.";
    }

    if (!v.password) {
      newErrors.password = "Heslo je povinné.";
    } else if (v.password.length < 8) {
      newErrors.password = "Heslo musí mať aspoň 8 znakov.";
    } else if (!/[0-9]/.test(v.password)) {
      newErrors.password = "Heslo musí obsahovať aspoň jedno číslo.";
    }

    if (!v.passwordConfirm) {
      newErrors.passwordConfirm = "Potvrď heslo.";
    } else if (v.passwordConfirm !== v.password) {
      newErrors.passwordConfirm = "Heslá sa nezhodujú.";
    }

    if (!v.favoriteSport.trim()) {
      newErrors.favoriteSport = "Vyber alebo zadaj obľúbený šport.";
    }

    if (!v.acceptTerms) {
      newErrors.acceptTerms = "Musíš súhlasiť s podmienkami.";
    }

    return newErrors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMsg(null);
    setErrors({});

    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim().toLowerCase(),
          password: values.password,
          favoriteSport: values.favoriteSport.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors((prev) => ({
          ...prev,
          general: data?.error ?? "Registrácia zlyhala.",
        }));
        return;
      }

      setSuccessMsg("Účet bol vytvorený. Môžeš sa prihlásiť.");
      setValues(initialValues);

      setTimeout(() => {
        router.push("/login?registered=1");
      }, 800);
    } catch (error) {
      console.error(error);
      setErrors((prev) => ({
        ...prev,
        general: "Pri komunikácii so serverom nastala chyba.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
      {errors.general && (
        <div className="rounded-md border border-red-500/70 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {errors.general}
        </div>
      )}
      {successMsg && (
        <div className="rounded-md border border-emerald-500/70 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
          {successMsg}
        </div>
      )}

      {/* MENO */}
      <div className="space-y-1 text-xs">
        <label className="block text-slate-200" htmlFor="name">
          Meno
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={handleChange}
          className={`w-full rounded-md border bg-slate-950/70 px-3 py-2 text-sm text-slate-50 outline-none placeholder:text-slate-500 ${
            errors.name
              ? "border-red-500 focus:border-red-400"
              : "border-slate-700 focus:border-emerald-400"
          }`}
        />
        {errors.name && (
          <p className="text-[11px] text-red-400">{errors.name}</p>
        )}
      </div>

      {/* EMAIL */}
      <div className="space-y-1 text-xs">
        <label className="block text-slate-200" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          className={`w-full rounded-md border bg-slate-950/70 px-3 py-2 text-sm text-slate-50 outline-none placeholder:text-slate-500 ${
            errors.email
              ? "border-red-500 focus:border-red-400"
              : "border-slate-700 focus:border-emerald-400"
          }`}
        />
        {errors.email && (
          <p className="text-[11px] text-red-400">{errors.email}</p>
        )}
      </div>

      {/* HESLO */}
      <div className="space-y-1 text-xs">
        <label className="block text-slate-200" htmlFor="password">
          Heslo
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          className={`w-full rounded-md border bg-slate-950/70 px-3 py-2 text-sm text-slate-50 outline-none placeholder:text-slate-500 ${
            errors.password
              ? "border-red-500 focus:border-red-400"
              : "border-slate-700 focus:border-emerald-400"
          }`}
          placeholder="Min. 8 znakov a číslo"
        />
        {errors.password && (
          <p className="text-[11px] text-red-400">{errors.password}</p>
        )}
      </div>

      {/* POTVRDENIE HESLA */}
      <div className="space-y-1 text-xs">
        <label className="block text-slate-200" htmlFor="passwordConfirm">
          Potvrdenie hesla
        </label>
        <input
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          autoComplete="new-password"
          value={values.passwordConfirm}
          onChange={handleChange}
          className={`w-full rounded-md border bg-slate-950/70 px-3 py-2 text-sm text-slate-50 outline-none placeholder:text-slate-500 ${
            errors.passwordConfirm
              ? "border-red-500 focus:border-red-400"
              : "border-slate-700 focus:border-emerald-400"
          }`}
        />
        {errors.passwordConfirm && (
          <p className="text-[11px] text-red-400">
            {errors.passwordConfirm}
          </p>
        )}
      </div>

      {/* OBĽÚBENÝ ŠPORT */}
      <div className="space-y-1 text-xs">
        <label className="block text-slate-200" htmlFor="favoriteSport">
          Obľúbená liga
        </label>
        <input
          id="favoriteSport"
          name="favoriteSport"
          type="text"
          value={values.favoriteSport}
          onChange={handleChange}
          className={`w-full rounded-md border bg-slate-950/70 px-3 py-2 text-sm text-slate-50 outline-none placeholder:text-slate-500 ${
            errors.favoriteSport
              ? "border-red-500 focus:border-red-400"
              : "border-slate-700 focus:border-emerald-400"
          }`}
          placeholder="Napr. NHL, NBA..."
        />
        {errors.favoriteSport && (
          <p className="text-[11px] text-red-400">
            {errors.favoriteSport}
          </p>
        )}
      </div>

      {/* SÚHLAS S PODMIENKAMI */}
      <div className="flex items-start gap-2 text-[11px]">
        <input
          id="acceptTerms"
          name="acceptTerms"
          type="checkbox"
          checked={values.acceptTerms}
          onChange={handleChange}
          className="mt-[3px] h-3 w-3 rounded border-slate-600 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
        />
        <label htmlFor="acceptTerms" className="text-slate-300">
          Súhlasím so spracovaním osobných údajov a podmienkami používania
          aplikácie.
        </label>
      </div>
      {errors.acceptTerms && (
        <p className="text-[11px] text-red-400">{errors.acceptTerms}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 inline-flex w-full items-center justify-center rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Registrujem..." : "Zaregistrovať sa"}
      </button>
    </form>
  );
}
