
"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState, type FormEvent } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";

export default function ClientSignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (!phone) {
      setError("Please enter your phone number.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Registration failed. Please try again.");
        return;
      }

      setSuccess(result.message);
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("Unable to connect. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-start justify-center bg-[#FCEFDE] px-5 pt-0 pb-4">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-lg sm:p-8">

        <div className="relative mb-5 flex items-center justify-center">

          <Link
            href="/"
            className="absolute left-0 text-sm font-semibold text-[#680105] hover:underline"
          >
            ← Back to Home
          </Link>

          <Image
            src="/HYC-Logo.png"
            alt="H.Y. Consult LTD. Logo"
            width={180}
            height={90}
            priority
            className="h-auto w-44 object-contain"
          />

        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label htmlFor="fullName" className="mb-2 block text-sm font-semibold text-[#292524]">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              placeholder="Enter your full name"
              required
              autoComplete="name"
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full rounded-lg border border-gray-400 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-500 outline-none focus:border-[#680105] focus:ring-1 focus:ring-[#680105]"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#292524]">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email address"
              required
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-gray-400 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-500 outline-none focus:border-[#680105] focus:ring-1 focus:ring-[#680105]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#292524]">
              Phone Number
            </label>

            <Suspense
  fallback={
    <div className="h-[46px] w-full rounded-lg border border-gray-400 bg-white" />
  }
>
  <PhoneInput
    defaultCountry="ng"
    value={phone}
    onChange={(value) => setPhone(value)}
    preferredCountries={["ng", "gb", "us", "ca"]}
    inputProps={{
      name: "phone",
      required: true,
      autoComplete: "tel",
      placeholder: "Enter your phone number",
    }}
  />
</Suspense>
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#292524]">
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                required
                minLength={6}
                maxLength={128}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-gray-400 bg-white px-4 py-3 pr-20 text-sm text-gray-900 placeholder:text-gray-500 outline-none focus:border-[#680105] focus:ring-1 focus:ring-[#680105]"
              />

              <button
  type="button"
  onClick={() => setShowPassword(!showPassword)}
  aria-label={showPassword ? "Hide password" : "Show password"}
  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#680105]"
>
  {showPassword ? (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 7 9 7a13.2 13.2 0 0 1-3 3.5" />
      <path d="M6.2 6.2C3.6 7.8 2 12 2 12s4 7 10 7a10 10 0 0 0 4-.8" />
    </svg>
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )}
</button>
            </div>

            <p className="mt-2 text-xs text-gray-600">
              Use at least 6 characters.
            </p>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-[#292524]">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Enter your password again"
              required
              minLength={6}
              maxLength={128}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-lg border border-gray-400 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-500 outline-none focus:border-[#680105] focus:ring-1 focus:ring-[#680105]"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="inline-flex w-fit items-center justify-center rounded-full bg-[#680105] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#4d0004] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Registering..." : "Sign up"}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-[#57534e]">
          Already have an account?{" "}
          <Link href="/client-login" className="font-bold text-[#680105] hover:underline">
            Sign In
          </Link>
        </p>

      </div>
    </main>
  );
}
