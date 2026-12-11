"use client";

import React, { useEffect, useState } from "react";
import { Save, AlertCircle, CheckCircle2, Upload, Image as ImageIcon, RotateCcw, Loader2, User, ShieldCheck, Eye, EyeOff } from "lucide-react";

export default function AdminSettingsPage() {
  const [usdtRateBDT, setUsdtRateBDT] = useState(127);

  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [telegramGroupUrl, setTelegramGroupUrl] = useState("");
  const [telegramChannelUrl, setTelegramChannelUrl] = useState("");
  const [homeTickerText, setHomeTickerText] = useState("");
  const [homeBanner1, setHomeBanner1] = useState("/homepage-banner.jpg");
  const [homeBanner2, setHomeBanner2] = useState("/homepage-banner-2.jpg");
  const [profileBanner, setProfileBanner] = useState("/profile-banner-hq.jpg");
  const [uploadingBanner1, setUploadingBanner1] = useState(false);
  const [uploadingBanner2, setUploadingBanner2] = useState(false);
  const [uploadingProfileBanner, setUploadingProfileBanner] = useState(false);
  const [minWithdrawBDT, setMinWithdrawBDT] = useState(250);
  const [minWithdrawUSDT, setMinWithdrawUSDT] = useState(6);
  const [signupBonusBDT, setSignupBonusBDT] = useState(500);
  const [withdrawFeePercent, setWithdrawFeePercent] = useState(15);
  const [withdrawStartTime, setWithdrawStartTime] = useState("10:00");
  const [withdrawEndTime, setWithdrawEndTime] = useState("18:00");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Admin Credentials State
  const [adminUsername, setAdminUsername] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [savingCredentials, setSavingCredentials] = useState(false);
  const [credError, setCredError] = useState("");
  const [credSuccess, setCredSuccess] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.setting) {
          const s = data.setting;
          setUsdtRateBDT(s.usdtRateBDT || 127);
          setWhatsappUrl(s.whatsappUrl || "");
          setTelegramGroupUrl(s.telegramGroupUrl || "");
          setTelegramChannelUrl(s.telegramChannelUrl || "");
          setHomeTickerText(s.homeTickerText || "");
          setHomeBanner1(s.homeBanner1 || "/homepage-banner.jpg");
          setHomeBanner2(s.homeBanner2 || "/homepage-banner-2.jpg");
          setProfileBanner(s.profileBanner || "/profile-banner-hq.jpg");
          setMinWithdrawBDT(s.minWithdrawBDT || 250);
          setMinWithdrawUSDT(s.minWithdrawUSDT || 6);
          setSignupBonusBDT(s.signupBonusBDT ?? 500);
          setWithdrawFeePercent(s.withdrawFeePercent || 15);
          setWithdrawStartTime(s.withdrawStartTime || "10:00");
          setWithdrawEndTime(s.withdrawEndTime || "18:00");
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch("/api/admin/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.admin) {
          setAdminUsername(data.admin.username || "");
          setAdminEmail(data.admin.email || "");
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveAdminCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredError("");
    setCredSuccess("");

    if (!currentPassword) {
      setCredError("Please enter your current password to save changes.");
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setCredError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setCredError("New password and confirm password do not match.");
      return;
    }

    setSavingCredentials(true);
    try {
      const res = await fetch("/api/admin/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newUsername: adminUsername,
          newEmail: adminEmail,
          newPassword: newPassword || undefined,
          confirmPassword: confirmPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCredError(data.error || "Failed to update admin credentials.");
      } else {
        setCredSuccess(data.message || "Admin credentials updated successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        if (data.admin) {
          setAdminUsername(data.admin.username || adminUsername);
          setAdminEmail(data.admin.email || adminEmail);
        }
        setTimeout(() => setCredSuccess(""), 4000);
      }
    } catch {
      setCredError("Network error while updating credentials.");
    } finally {
      setSavingCredentials(false);
    }
  };

  const handleBannerUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    bannerIndex: 1 | 2
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (JPG, PNG, WEBP).");
      return;
    }

    if (bannerIndex === 1) setUploadingBanner1(true);
    else setUploadingBanner2(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("prefix", `home_banner_${bannerIndex}`);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        if (bannerIndex === 1) {
          setHomeBanner1(data.url);
        } else {
          setHomeBanner2(data.url);
        }
      } else {
        alert(data.error || `Failed to upload Banner ${bannerIndex}`);
      }
    } catch {
      alert(`Network error while uploading Banner ${bannerIndex}`);
    } finally {
      if (bannerIndex === 1) setUploadingBanner1(false);
      else setUploadingBanner2(false);
      e.target.value = "";
    }
  };

  const handleProfileBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (JPG, PNG, WEBP).");
      return;
    }

    setUploadingProfileBanner(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("prefix", "profile_banner");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setProfileBanner(data.url);
      } else {
        alert(data.error || "Failed to upload Profile Banner.");
      }
    } catch {
      alert("Network error while uploading Profile Banner.");
    } finally {
      setUploadingProfileBanner(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usdtRateBDT,
          whatsappUrl,
          telegramGroupUrl,
          telegramChannelUrl,
          homeTickerText,
          homeBanner1,
          homeBanner2,
          profileBanner,
          minWithdrawBDT,
          minWithdrawUSDT,
          signupBonusBDT,
          withdrawFeePercent,
          withdrawStartTime,
          withdrawEndTime,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Settings updated successfully!");
        setTimeout(() => setMessage(""), 3500);
      } else {
        alert(data.error || "Failed to update settings.");
      }
    } catch {
      alert("Network error.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading settings...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl font-black text-white tracking-tight">
          Platform Configuration
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure USDT exchange rate, support channels, banners, and withdrawal rules.
        </p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-2xl flex items-center gap-2">
          <CheckCircle2 size={18} />
          <span>{message}</span>
        </div>
      )}

      {/* Admin Account Credentials Card */}
      <form
        onSubmit={handleSaveAdminCredentials}
        className="p-5 sm:p-6 rounded-2xl bg-[#1E293B] border border-slate-800 space-y-4"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
          <ShieldCheck size={18} className="text-amber-400 shrink-0" />
          <div>
            <h2 className="text-sm font-extrabold text-amber-400 uppercase tracking-wider">
              Admin Login ID &amp; Password Security
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Change your admin login username/ID, email, or password anytime.
            </p>
          </div>
        </div>

        {credError && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-xl flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{credError}</span>
          </div>
        )}

        {credSuccess && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-xl flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{credSuccess}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Admin Username / Login ID
            </label>
            <input
              type="text"
              value={adminUsername}
              onChange={(e) => setAdminUsername(e.target.value)}
              placeholder="Enter admin username"
              required
              className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Admin Email
            </label>
            <input
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="Enter admin email"
              required
              className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none focus:border-amber-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Current Password <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                type={showCurrentPw ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password to confirm changes"
                required
                className="w-full px-4 pr-10 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw(!showCurrentPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              New Password <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <div className="relative">
              <input
                type={showNewPw ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep existing password"
                className="w-full px-4 pr-10 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowNewPw(!showNewPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Confirm New Password
            </label>
            <input
              type={showNewPw ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingCredentials}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <ShieldCheck size={16} />
          <span>{savingCredentials ? "Updating..." : "Update Admin ID & Password"}</span>
        </button>
      </form>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Currency Exchange Rate Card */}
        <div className="p-6 rounded-2xl bg-[#1E293B] border border-slate-800 space-y-4">
          <h2 className="text-sm font-extrabold text-cyan-400 uppercase tracking-wider">
            Currency Exchange Rate
          </h2>
          <div className="w-full sm:w-64">
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              1 USDT Rate in BDT
            </label>
            <input
              type="number"
              value={usdtRateBDT}
              onChange={(e) => setUsdtRateBDT(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white font-bold outline-none"
            />
          </div>
        </div>

        {/* Withdrawal Rules Card */}
        <div className="p-6 rounded-2xl bg-[#1E293B] border border-slate-800 space-y-4">
          <h2 className="text-sm font-extrabold text-cyan-400 uppercase tracking-wider">
            Withdrawal Operating Rules
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Minimum Withdrawal for bKash/Nagad (BDT)
              </label>
              <input
                type="number"
                value={minWithdrawBDT}
                onChange={(e) => setMinWithdrawBDT(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Minimum Withdrawal for USDT ($ / Crypto)
              </label>
              <input
                type="number"
                value={minWithdrawUSDT}
                onChange={(e) => setMinWithdrawUSDT(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Signup Bonus Reserve (BDT - Non-Withdrawable)
              </label>
              <input
                type="number"
                value={signupBonusBDT}
                onChange={(e) => setSignupBonusBDT(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-amber-400 font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Platform Withdrawal Fee (%)
              </label>
              <input
                type="number"
                value={withdrawFeePercent}
                onChange={(e) => setWithdrawFeePercent(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Withdrawal Hours (Start Time)
              </label>
              <input
                type="time"
                value={withdrawStartTime}
                onChange={(e) => setWithdrawStartTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Withdrawal Hours (End Time)
              </label>
              <input
                type="time"
                value={withdrawEndTime}
                onChange={(e) => setWithdrawEndTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none"
              />
            </div>
          </div>
        </div>

        {/* Homepage & Profile Banners */}
        <div className="p-6 rounded-2xl bg-[#1E293B] border border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
            <div>
              <h2 className="text-sm font-extrabold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                <ImageIcon size={18} className="text-amber-400" />
                <span>Platform Banners (Homepage & Profile)</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Upload custom banners displayed on the home page carousel slider and profile page header.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Banner 1 */}
            <div className="p-4 rounded-xl bg-[#0F172A] border border-slate-700/70 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Carousel Slide 1 Banner
                </span>
                {homeBanner1 !== "/homepage-banner.jpg" && (
                  <button
                    type="button"
                    onClick={() => setHomeBanner1("/homepage-banner.jpg")}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw size={12} />
                    Reset Default
                  </button>
                )}
              </div>

              {/* Preview Box */}
              <div className="relative aspect-[825/365] w-full rounded-lg overflow-hidden border border-slate-700 bg-slate-900 shadow-inner group">
                <img
                  src={homeBanner1 || "/homepage-banner.jpg"}
                  alt="Homepage Banner 1 Preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-xs text-white font-medium bg-black/70 px-2.5 py-1 rounded-md">
                    Slide 1 Live Preview
                  </span>
                </div>
              </div>

              {/* Upload Controls */}
              <div className="space-y-2">
                <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs cursor-pointer shadow-md transition-all active:scale-98">
                  {uploadingBanner1 ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Uploading Banner 1...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={15} />
                      <span>Upload Banner 1 Image</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleBannerUpload(e, 1)}
                    disabled={uploadingBanner1}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Or Enter Image URL:
                  </label>
                  <input
                    type="text"
                    value={homeBanner1}
                    onChange={(e) => setHomeBanner1(e.target.value)}
                    placeholder="/homepage-banner.jpg or https://..."
                    className="w-full px-3 py-2 rounded-lg bg-[#1E293B] border border-slate-700 text-xs text-white font-mono outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Banner 2 */}
            <div className="p-4 rounded-xl bg-[#0F172A] border border-slate-700/70 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                  Carousel Slide 2 Banner
                </span>
                {homeBanner2 !== "/homepage-banner-2.jpg" && (
                  <button
                    type="button"
                    onClick={() => setHomeBanner2("/homepage-banner-2.jpg")}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw size={12} />
                    Reset Default
                  </button>
                )}
              </div>

              {/* Preview Box */}
              <div className="relative aspect-[825/365] w-full rounded-lg overflow-hidden border border-slate-700 bg-slate-900 shadow-inner group">
                <img
                  src={homeBanner2 || "/homepage-banner-2.jpg"}
                  alt="Homepage Banner 2 Preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-xs text-white font-medium bg-black/70 px-2.5 py-1 rounded-md">
                    Slide 2 Live Preview
                  </span>
                </div>
              </div>

              {/* Upload Controls */}
              <div className="space-y-2">
                <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-bold text-xs cursor-pointer shadow-md transition-all active:scale-98">
                  {uploadingBanner2 ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Uploading Banner 2...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={15} />
                      <span>Upload Banner 2 Image</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleBannerUpload(e, 2)}
                    disabled={uploadingBanner2}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Or Enter Image URL:
                  </label>
                  <input
                    type="text"
                    value={homeBanner2}
                    onChange={(e) => setHomeBanner2(e.target.value)}
                    placeholder="/homepage-banner-2.jpg or https://..."
                    className="w-full px-3 py-2 rounded-lg bg-[#1E293B] border border-slate-700 text-xs text-white font-mono outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Profile Page Header Banner */}
            <div className="p-4 rounded-xl bg-[#0F172A] border border-slate-700/70 space-y-3 md:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <User size={14} />
                    Personal Center / Profile Page Header Banner
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Displayed at the top of the user&apos;s Profile Page (/profile) behind their avatar.
                  </p>
                </div>
                {profileBanner !== "/profile-banner-hq.jpg" && (
                  <button
                    type="button"
                    onClick={() => setProfileBanner("/profile-banner-hq.jpg")}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw size={12} />
                    Reset Default
                  </button>
                )}
              </div>

              {/* Preview Box */}
              <div className="relative h-32 sm:h-36 w-full rounded-lg overflow-hidden border border-slate-700 bg-slate-900 shadow-inner group">
                <img
                  src={profileBanner || "/profile-banner-hq.jpg"}
                  alt="Profile Banner Preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex items-end p-3 pointer-events-none">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full border-2 border-amber-400 bg-slate-800 flex items-center justify-center text-white text-xs font-black shadow-md">
                      ZC
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold">
                        User Profile Live Header
                      </div>
                      <div className="text-[10px] text-slate-300">
                        Shows behind user avatar on /profile
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Upload Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-slate-950 font-bold text-xs cursor-pointer shadow-md transition-all active:scale-98">
                  {uploadingProfileBanner ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Uploading Profile Banner...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={15} />
                      <span>Upload Profile Banner Image</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfileBannerUpload}
                    disabled={uploadingProfileBanner}
                    className="hidden"
                  />
                </label>

                <div>
                  <input
                    type="text"
                    value={profileBanner}
                    onChange={(e) => setProfileBanner(e.target.value)}
                    placeholder="/profile-banner-hq.jpg or https://..."
                    className="w-full px-3 py-2.5 rounded-xl bg-[#1E293B] border border-slate-700 text-xs text-white font-mono outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Social & Support Links */}
        <div className="p-6 rounded-2xl bg-[#1E293B] border border-slate-800 space-y-4">
          <h2 className="text-sm font-extrabold text-cyan-400 uppercase tracking-wider">
            Social & Customer Support Links
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                WhatsApp Support URL
              </label>
              <input
                type="text"
                value={whatsappUrl}
                onChange={(e) => setWhatsappUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Telegram Group URL
              </label>
              <input
                type="text"
                value={telegramGroupUrl}
                onChange={(e) => setTelegramGroupUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Telegram Channel URL
              </label>
              <input
                type="text"
                value={telegramChannelUrl}
                onChange={(e) => setTelegramChannelUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Home Announcement Ticker
              </label>
              <input
                type="text"
                value={homeTickerText}
                onChange={(e) => setHomeTickerText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white outline-none"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-500 text-white font-extrabold text-base shadow-lg shadow-blue-500/20 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Save size={18} />
          <span>{saving ? "Saving Changes..." : "Save Platform Configurations"}</span>
        </button>
      </form>
    </div>
  );
}
