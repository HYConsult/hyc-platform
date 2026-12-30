
"use client";

import { useState, type FormEvent } from "react";

type ProfileFormProps = {
  phone: string;
  username: string | null;
};

export default function ProfileForm({
  phone: initialPhone,
  username: initialUsername,
}: ProfileFormProps) {
  const [phone, setPhone] = useState(initialPhone);
  const [username, setUsername] = useState(initialUsername ?? "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone, username }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update your profile.");
      }

      setPhone(result.user.phone);
      setUsername(result.user.username ?? "");
      setMessage("Your profile has been updated successfully.");
      setError(false);
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form id="profile-form" onSubmit={handleSubmit} className="contents">
      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm text-gray-500"
        >
          Phone Number
        </label>
        <input
          id="phone"
          type="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 font-semibold text-[#292524] outline-none focus:border-[#680105]"
        />
      </div>

      <div>
        <label
          htmlFor="username"
          className="mb-2 block text-sm text-gray-500"
        >
          Username (Optional)
        </label>
        <input
          id="username"
          type="text"
          minLength={3}
          maxLength={20}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Choose a username"
          autoComplete="username"
          className="w-full rounded-lg border border-stone-300 px-3 py-2 font-semibold text-[#292524] outline-none focus:border-[#680105]"
        />
        <p className="mt-2 text-xs text-stone-500">
          3–20 characters: letters, numbers, underscores or periods.
        </p>
      </div>

      <div className="sm:col-span-2">
  {message && (
    <p
      role={error ? "alert" : "status"}
      className={`mb-4 rounded-lg p-4 text-sm ${
        error
          ? "bg-red-50 text-red-700"
          : "bg-green-50 text-green-800"
      }`}
    >
      {message}
    </p>
  )}
</div>
    </form>
  );
}
