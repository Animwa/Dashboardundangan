import { A as require_react, N as __toESM, O as createLucideIcon, S as require_jsx_runtime, d as copyToClipboard } from "./index-CrKKHuoc.js";
import { t as Copy } from "./copy-QO5zbM45.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Check = createLucideIcon("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var KeyRound = createLucideIcon("key-round", [["path", {
	d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
	key: "1s6t7t"
}], ["circle", {
	cx: "16.5",
	cy: "7.5",
	r: ".5",
	fill: "currentColor",
	key: "w0ekpg"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Save = createLucideIcon("save", [
	["path", {
		d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
		key: "1c8476"
	}],
	["path", {
		d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",
		key: "1ydtos"
	}],
	["path", {
		d: "M7 3v4a1 1 0 0 0 1 1h7",
		key: "t51u73"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Shield = createLucideIcon("shield", [["path", {
	d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
	key: "oel41y"
}]]);
// src/components/SettingsView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SHEET_SCHEMA = [
	{
		tab: "ADMIN",
		cols: "audit metadata (PIN hash, salt, iterasi & session hash disimpan aman di Script Properties Apps Script)"
	},
	{
		tab: "PROJECTS",
		cols: "project_id, project_name, client_name, client_phone, event_type, event_date, status, base_url, url_param, url_mode, wa_template, notes, created_at, updated_at, target_sheet_url, target_sheet_tab"
	},
	{
		tab: "TEMPLATES",
		cols: "template_id, project_id, title, base_url, url_param, url_mode, wa_body, updated_at"
	},
	{
		tab: "GUESTS",
		cols: "guest_id, project_id, name, phone, phone_normalized, group_label, token, personal_url, status, admin_note, wa_open_count, last_wa_opened_at, sent_confirmed_at, created_at, updated_at"
	},
	{
		tab: "SEND_LOGS",
		cols: "log_id, project_id, guest_id, guest_name, action, channel, note, actor, created_at"
	},
	{
		tab: "SETTINGS",
		cols: "key, value, description"
	}
];
function SettingsView({ settings, auth, onSaveSettings, onChangePin, onNotify, onSwitchToLive }) {
	const [form, setForm] = import_react.useState(settings);
	const [saving, setSaving] = import_react.useState(false);
	const [currentPin, setCurrentPin] = import_react.useState("");
	const [newPin, setNewPin] = import_react.useState("");
	const [pinBusy, setPinBusy] = import_react.useState(false);
	const [copiedCmd, setCopiedCmd] = import_react.useState(false);
	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		try {
			await onSaveSettings(form);
		} finally {
			setSaving(false);
		}
	};
	const handlePinSubmit = async (e) => {
		e.preventDefault();
		if (newPin.trim().length < 6) {
			onNotify("PIN baru minimal 6 karakter.", "error");
			return;
		}
		setPinBusy(true);
		try {
			if (await onChangePin(currentPin.trim(), newPin.trim())) {
				setCurrentPin("");
				setNewPin("");
			}
		} finally {
			setPinBusy(false);
		}
	};
	const ghWorkflowCmd = `git init\ngit rm -r --cached --ignore-unmatch apps-script Code.gs public/assets/aistudio .aistudio src/assets/images .env .env.local\ngit remote remove origin 2>$null\ngit remote add origin https://github.com/Animwa/Dashboardundangan.git\ngit add .\ngit commit -m "Deploy Invitation Management System ke GitHub Pages"\ngit branch -M main\ngit push -u origin main`;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6 animate-ims-in max-w-4xl",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
						className: "text-sm font-semibold text-[#0F172A] flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Shield, { className: "w-4 h-4 text-[#9E7A34]" }), "Status Koneksi Backend"]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-slate-600",
						children: auth.isDemo ? "Sedang berjalan pada Mode Pratinjau Lokal (data contoh di memori browser)." : `Terhubung ke Google Apps Script / Gateway: ${auth.apiUrl}`
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex items-center gap-2 shrink-0",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: onSwitchToLive,
						className: "min-h-[38px] px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold cursor-pointer whitespace-nowrap",
						children: auth.isDemo ? "Hubungkan Backend" : "Ganti Server"
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: handleSave,
				className: "rounded-xl border border-slate-200 bg-white p-6 space-y-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-base font-semibold text-[#0F172A]",
						children: "Pengaturan Default Bisnis"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-slate-500 mt-0.5",
						children: "Tersimpan di tab SETTINGS Google Sheets dan diterapkan saat membuat proyek baru."
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Nama Bisnis / Studio"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: form.business_name,
									onChange: (e) => setForm({
										...form,
										business_name: e.target.value
									}),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Parameter URL Default"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: form.default_url_param,
									onChange: (e) => setForm({
										...form,
										default_url_param: e.target.value
									}),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Jeda Kirim WA Bertahap (detik)"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "number",
									min: 1,
									max: 15,
									value: form.batch_delay_seconds,
									onChange: (e) => setForm({
										...form,
										batch_delay_seconds: e.target.value
									}),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Masa Berlaku Sesi Login (jam)"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "number",
									min: 1,
									max: 72,
									value: form.session_ttl_hours,
									onChange: (e) => setForm({
										...form,
										session_ttl_hours: e.target.value
									}),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1 sm:col-span-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Template Pesan WhatsApp Default"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
									rows: 5,
									value: form.default_wa_template,
									onChange: (e) => setForm({
										...form,
										default_wa_template: e.target.value
									}),
									className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono leading-relaxed"
								})]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex justify-end",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "submit",
							disabled: saving,
							className: "inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold cursor-pointer disabled:opacity-60",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Save, { className: "w-4 h-4" }), saving ? "Menyimpan..." : "Simpan Pengaturan"]
						})
					})
				]
			}),
			!auth.isDemo && /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: handlePinSubmit,
				className: "rounded-xl border border-slate-200 bg-white p-6 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
						className: "text-base font-semibold text-[#0F172A] flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(KeyRound, { className: "w-4 h-4 text-[#9E7A34]" }), "Ubah PIN Admin"]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-slate-500 mt-0.5",
						children: "PIN baru akan di-hash ulang dengan PBKDF2-HMAC-SHA256 dan salt acak baru."
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "password",
							required: true,
							value: currentPin,
							onChange: (e) => setCurrentPin(e.target.value),
							placeholder: "PIN saat ini",
							className: "min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "password",
							required: true,
							minLength: 6,
							value: newPin,
							onChange: (e) => setNewPin(e.target.value),
							placeholder: "PIN baru (min. 6 karakter)",
							className: "min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "submit",
						disabled: pinBusy,
						className: "min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm font-semibold text-[#0F172A] cursor-pointer disabled:opacity-60",
						children: pinBusy ? "Memproses..." : "Perbarui PIN"
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "rounded-xl border border-slate-200 bg-white p-6 space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "text-base font-semibold text-[#0F172A]",
					children: "Struktur 6 Tab Google Sheets"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs text-slate-500 mt-0.5",
					children: [
						"Otomatis dibuat lewat menu ",
						/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Invitation Management → 1. Setup / Lengkapi 6 Tab Sheet" }),
						" di Apps Script."
					]
				})] }), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "scroll-x-clean",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
						className: "w-full text-left text-xs min-w-[540px]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
							className: "border-b border-slate-200 text-slate-500",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "py-2 pr-4 font-semibold",
								children: "Nama Tab"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "py-2 font-semibold",
								children: "Kolom"
							})]
						}) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
							className: "divide-y divide-slate-100",
							children: SHEET_SCHEMA.map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("td", {
								className: "py-2.5 pr-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap",
								children: s.tab
							}), /* @__PURE__ */ import_jsx_runtime.jsx("td", {
								className: "py-2.5 font-mono text-[11px] text-slate-600 leading-relaxed",
								children: s.cols
							})] }, s.tab))
						})]
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "rounded-xl border border-slate-200 bg-white p-6 space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-start justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-base font-semibold text-[#0F172A]",
						children: "Panduan Deploy GitHub Pages (Tanpa Vercel)"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-slate-500 mt-0.5",
						children: [
							"Workflow otomatis sudah disiapkan di ",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: ".github/workflows/deploy-pages.yml" }),
							"."
						]
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: async () => {
							if (await copyToClipboard(ghWorkflowCmd)) {
								setCopiedCmd(true);
								onNotify("Perintah git berhasil disalin.", "success");
								setTimeout(() => setCopiedCmd(false), 1800);
							}
						},
						className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer shrink-0",
						children: [copiedCmd ? /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "w-3.5 h-3.5 text-emerald-700" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5" }), "Salin Git"]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("ol", {
					className: "list-decimal pl-5 space-y-1.5 text-xs text-slate-600 leading-relaxed",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							"Buat Google Sheets baru, buka ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Extensions → Apps Script" }),
							", tempel isi file lokal",
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "apps-script/Code.gs" }),
							", jalankan fungsi ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "setupSheets" }),
							", atur PIN admin via menu",
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Buat / Ganti PIN Admin (Properties)" }),
							" atau ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "simpanPinAdminKeProperties" }),
							", lalu",
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Deploy → Web app" }),
							" (Execute as: ",
							/* @__PURE__ */ import_jsx_runtime.jsx("em", { children: "Me" }),
							", Who has access: ",
							/* @__PURE__ */ import_jsx_runtime.jsx("em", { children: "Anyone" }),
							")."
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							"(Opsional) Deploy ",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "cloudflare-worker/worker.js" }),
							" untuk menyembunyikan URL Apps Script dan membatasi origin CORS ke domain GitHub Pages Anda."
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							"Di repository GitHub, buka ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Settings → Secrets and variables → Actions" }),
							" lalu tambahkan secret ",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "VITE_GAS_API_URL" }),
							" berisi URL Web App Apps Script / Cloudflare Worker."
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							"Buka ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Settings → Pages → Build and deployment" }),
							": pilih ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Deploy from a branch" }),
							", branch ",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "main" }),
							", folder ",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "/docs" }),
							" lalu ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Save" }),
							" (atau pilih",
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "GitHub Actions" }),
							" bila ingin build otomatis)."
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							"Buka di HP maupun laptop:",
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "https://animwa.github.io/Dashboardundangan/" }),
							" (bila belum pakai secret",
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "VITE_GAS_API_URL" }),
							", cukup tempel URL ",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "/exec" }),
							" langsung di halaman login)."
						] })
					]
				})]
			})
		]
	});
}
export { SettingsView as default };
