import { A as require_react, C as RefreshCw, D as CircleAlert, E as CircleCheck, N as __toESM, O as createLucideIcon, S as require_jsx_runtime, T as MessageCircle, _ as isSafeHttpUrl, a as ProjectStatusText, b as parseGuestsFromFile, c as buildPersonalUrl, d as copyToClipboard, f as exportGuestsToFile, g as generateId, h as generateGuestToken, i as Modal, l as buildWaMeUrl, m as formatShortDate, n as EmptyState, o as LOG_ACTION_LABELS, p as formatDateTime, r as GuestStatusText, s as PROJECT_STATUS_LABELS, t as ConfirmDialog, u as computeProjectStats, v as isValidSpreadsheetRef, w as Plus, x as renderWhatsAppMessage, y as normalizePhone } from "./index-CrKKHuoc.js";
import { t as Copy } from "./copy-QO5zbM45.js";
import { n as PenLine, t as Trash2 } from "./trash-2-DSeTHdyr.js";
import { t as Search } from "./search-BaPXg_S5.js";
import { cn as ResponsiveContainer, d as Pie, nt as Tooltip, t as PieChart, tt as Cell } from "./PieChart-CnC3dPyW.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArrowLeft = createLucideIcon("arrow-left", [["path", {
	d: "m12 19-7-7 7-7",
	key: "1l729n"
}], ["path", {
	d: "M19 12H5",
	key: "x3x0zl"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronLeft = createLucideIcon("chevron-left", [["path", {
	d: "m15 18-6-6 6-6",
	key: "1wnfg3"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronRight = createLucideIcon("chevron-right", [["path", {
	d: "m9 18 6-6-6-6",
	key: "mthhwq"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Download = createLucideIcon("download", [
	["path", {
		d: "M12 15V3",
		key: "m9g1x1"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}],
	["path", {
		d: "m7 10 5 5 5-5",
		key: "brsn70"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ExternalLink = createLucideIcon("external-link", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "M10 14 21 3",
		key: "gplh6r"
	}],
	["path", {
		d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
		key: "a6xqqp"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Eye = createLucideIcon("eye", [["path", {
	d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
	key: "1nclc0"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var RotateCcw = createLucideIcon("rotate-ccw", [["path", {
	d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
	key: "1357e3"
}], ["path", {
	d: "M3 3v5h5",
	key: "1xhq8a"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Upload = createLucideIcon("upload", [
	["path", {
		d: "M12 3v12",
		key: "1x0j5s"
	}],
	["path", {
		d: "m17 8-5-5-5 5",
		key: "7q97r8"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}]
]);
// src/components/GuestModals.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function GuestFormModal({ project, guest, onClose, onSave }) {
	const isNew = !guest;
	const [name, setName] = import_react.useState(guest?.name || "");
	const [phone, setPhone] = import_react.useState(guest?.phone || "");
	const [groupLabel, setGroupLabel] = import_react.useState(guest?.group_label || "Umum");
	const [token, setToken] = import_react.useState(guest?.token || generateGuestToken(10));
	const [adminNote, setAdminNote] = import_react.useState(guest?.admin_note || "");
	const [saving, setSaving] = import_react.useState(false);
	const previewUrl = buildPersonalUrl(project.base_url, project.url_param, project.url_mode, name || "Nama Tamu", token);
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!name.trim()) return;
		setSaving(true);
		try {
			const now = (/* @__PURE__ */ new Date()).toISOString();
			await onSave({
				guest_id: guest?.guest_id || generateId("gst"),
				project_id: project.project_id,
				name: name.trim(),
				phone: phone.trim(),
				phone_normalized: normalizePhone(phone),
				group_label: groupLabel.trim() || "Umum",
				token: token.trim() || generateGuestToken(10),
				personal_url: buildPersonalUrl(project.base_url, project.url_param, project.url_mode, name.trim(), token.trim() || generateGuestToken(10)),
				status: guest?.status || "PENDING",
				admin_note: adminNote.trim(),
				wa_open_count: guest?.wa_open_count || 0,
				last_wa_opened_at: guest?.last_wa_opened_at || "",
				sent_confirmed_at: guest?.sent_confirmed_at || "",
				created_at: guest?.created_at || now,
				updated_at: now
			}, isNew);
			onClose();
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(Modal, {
		open: true,
		onClose,
		title: isNew ? "Tambah Tamu Baru" : "Edit Data Tamu",
		subtitle: project.project_name,
		maxWidth: "max-w-lg",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			onSubmit: handleSubmit,
			className: "space-y-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
						className: "block text-xs font-semibold text-[#0F172A]",
						children: "Nama Tamu *"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "text",
						required: true,
						value: name,
						onChange: (e) => setName(e.target.value),
						placeholder: "Contoh: Bpk. H. Gunawan & Keluarga",
						className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "No. WhatsApp"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "tel",
								value: phone,
								onChange: (e) => setPhone(e.target.value),
								placeholder: "0812...",
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
							}),
							phone && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[11px] font-mono text-slate-500",
								children: ["Normal: ", normalizePhone(phone) || "-"]
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-xs font-semibold text-[#0F172A]",
							children: "Grup / Kategori"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "text",
							value: groupLabel,
							onChange: (e) => setGroupLabel(e.target.value),
							placeholder: "VIP, Keluarga, Sahabat",
							className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-xs font-semibold text-[#0F172A]",
							children: "Token Unik"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => setToken(generateGuestToken(10)),
							className: "text-[11px] font-semibold text-[#9E7A34] hover:underline cursor-pointer",
							children: "Buat Ulang Token"
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "text",
						value: token,
						onChange: (e) => setToken(e.target.value.replace(/\s+/g, "")),
						className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
					})]
				}),
				previewUrl && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] font-semibold text-slate-500",
						children: "Pratinjau URL Personal"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-mono text-[#0F172A] break-all",
						children: previewUrl
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
						className: "block text-xs font-semibold text-[#0F172A]",
						children: "Catatan Admin"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
						rows: 2,
						value: adminNote,
						onChange: (e) => setAdminNote(e.target.value),
						placeholder: "Catatan pengiriman atau prioritas tamu...",
						className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex justify-end gap-2 pt-3 border-t border-slate-200",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: onClose,
						className: "min-h-[42px] px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer",
						children: "Batal"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "submit",
						disabled: saving,
						className: "min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold cursor-pointer disabled:opacity-60",
						children: saving ? "Menyimpan..." : isNew ? "Tambah Tamu" : "Simpan Perubahan"
					})]
				})
			]
		})
	});
}
function GuestDetailModal({ project, guest, logs, onClose, onUpdateStatus, onUpdateNote, onNotify }) {
	const [note, setNote] = import_react.useState(guest.admin_note || "");
	const [savingNote, setSavingNote] = import_react.useState(false);
	const personalUrl = buildPersonalUrl(project.base_url, project.url_param, project.url_mode, guest.name, guest.token);
	const waMessage = renderWhatsAppMessage(project.wa_template, {
		nama_tamu: guest.name,
		nama_proyek: project.project_name,
		nama_klien: project.client_name,
		jenis_acara: project.event_type,
		tanggal_acara: formatShortDate(project.event_date),
		link_undangan: personalUrl,
		token: guest.token,
		grup: guest.group_label
	});
	const waUrl = buildWaMeUrl(guest.phone, waMessage);
	const guestLogs = logs.filter((l) => l.guest_id === guest.guest_id);
	const handleOpenWa = async () => {
		window.open(waUrl, "_blank", "noopener,noreferrer");
		await onUpdateStatus(guest.guest_id, "WA_OPENED", "WHATSAPP", "WhatsApp dibuka oleh admin (belum dianggap terkirim sampai dikonfirmasi).");
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(Modal, {
		open: true,
		onClose,
		title: guest.name,
		subtitle: `${guest.group_label || "Umum"} · ${guest.phone_normalized || guest.phone || "Tanpa nomor"}`,
		maxWidth: "max-w-2xl",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] font-medium text-slate-500",
							children: "Status Pengiriman"
						}), /* @__PURE__ */ import_jsx_runtime.jsx(GuestStatusText, { status: guest.status })]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-5 text-xs text-slate-600 tabular-nums",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-slate-500",
							children: "WA Dibuka"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "font-mono font-semibold text-[#0F172A]",
							children: [guest.wa_open_count, "x"]
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-slate-500",
							children: "Token"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-mono font-semibold text-[#0F172A]",
							children: guest.token
						})] })]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-semibold text-[#0F172A]",
							children: "URL Undangan Personal"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: async () => {
									const ok = await copyToClipboard(personalUrl);
									onNotify(ok ? "Link personal disalin." : "Gagal menyalin link.", ok ? "success" : "error");
								},
								className: "inline-flex items-center gap-1 text-xs font-semibold text-[#9E7A34] hover:underline cursor-pointer",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5" }), "Salin Link"]
							}), personalUrl && /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
								href: personalUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:underline",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "w-3.5 h-3.5" }), "Buka"]
							})]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "p-3 rounded-lg border border-slate-200 bg-white font-mono text-xs text-[#0F172A] break-all",
						children: personalUrl || "Isi URL base pada tab Template URL terlebih dahulu."
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-semibold text-[#0F172A]",
							children: "Pratinjau Pesan WhatsApp"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: async () => {
								const ok = await copyToClipboard(waMessage);
								onNotify(ok ? "Pesan WhatsApp disalin." : "Gagal menyalin pesan.", ok ? "success" : "error");
							},
							className: "inline-flex items-center gap-1 text-xs font-semibold text-[#9E7A34] hover:underline cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5" }), "Salin Pesan"]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("pre", {
						className: "p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-sans text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[160px] overflow-y-auto",
						children: waMessage
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-[11px] text-slate-500",
						children: [
							"Catatan: membuka WhatsApp hanya mencatat status ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "WA Dibuka" }),
							", bukan bukti terkirim. Klik ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Tandai Terkonfirmasi" }),
							" setelah pesan benar-benar terkirim."
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: handleOpenWa,
								className: "min-h-[44px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(MessageCircle, { className: "w-4 h-4 text-[#E4C680]" }), "Buka WhatsApp"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => onUpdateStatus(guest.guest_id, "SENT_CONFIRMED", "MANUAL", "Dikonfirmasi terkirim secara manual oleh admin."),
								className: "min-h-[44px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "w-4 h-4" }), "Tandai Terkonfirmasi"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => onUpdateStatus(guest.guest_id, "FAILED", "MANUAL", "Pengiriman ditandai gagal oleh admin."),
								className: "min-h-[40px] px-4 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleAlert, { className: "w-3.5 h-3.5" }), "Tandai Gagal"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => onUpdateStatus(guest.guest_id, "PENDING", "MANUAL", "Status dikembalikan menjadi Belum Dikirim."),
								className: "min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, { className: "w-3.5 h-3.5" }), "Reset Belum Dikirim"]
							})
						]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2 pt-3 border-t border-slate-200",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
						className: "block text-xs font-semibold text-[#0F172A]",
						children: "Catatan Admin"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-col sm:flex-row gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "text",
							value: note,
							onChange: (e) => setNote(e.target.value),
							placeholder: "Tambahkan catatan untuk tamu ini...",
							className: "flex-1 min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							disabled: savingNote,
							onClick: async () => {
								setSavingNote(true);
								try {
									await onUpdateNote(guest, note.trim());
								} finally {
									setSavingNote(false);
								}
							},
							className: "min-h-[40px] px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold cursor-pointer disabled:opacity-60",
							children: savingNote ? "Menyimpan..." : "Simpan Catatan"
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2 pt-3 border-t border-slate-200",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-semibold text-[#0F172A]",
						children: "Riwayat Aktivitas Tamu"
					}), guestLogs.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-slate-400",
						children: "Belum ada riwayat aktivitas untuk tamu ini."
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "space-y-2 max-h-[150px] overflow-y-auto",
						children: guestLogs.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-start justify-between gap-3 text-xs py-1.5 border-b border-slate-100 last:border-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-semibold text-[#0F172A]",
								children: LOG_ACTION_LABELS[l.action] || l.action
							}), l.note && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-slate-500",
								children: l.note
							})] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums",
								children: formatDateTime(l.created_at)
							})]
						}, l.log_id))
					})]
				})
			]
		})
	});
}
function BatchWhatsAppModal({ project, guests, onClose, onUpdateStatus, onNotify }) {
	const [idx, setIdx] = import_react.useState(0);
	const current = guests[idx];
	if (!current) return null;
	const personalUrl = buildPersonalUrl(project.base_url, project.url_param, project.url_mode, current.name, current.token);
	const msg = renderWhatsAppMessage(project.wa_template, {
		nama_tamu: current.name,
		nama_proyek: project.project_name,
		nama_klien: project.client_name,
		jenis_acara: project.event_type,
		tanggal_acara: formatShortDate(project.event_date),
		link_undangan: personalUrl,
		token: current.token,
		grup: current.group_label
	});
	const waUrl = buildWaMeUrl(current.phone, msg);
	const progress = Math.round((idx + 1) / guests.length * 100);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Modal, {
		open: true,
		onClose,
		title: "Kirim WhatsApp Bertahap",
		subtitle: `Tamu ${idx + 1} dari ${guests.length} · Membuka WhatsApp tidak dianggap bukti terkirim`,
		maxWidth: "max-w-xl",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "h-1.5 w-full rounded-full bg-slate-100 overflow-hidden",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-full bg-[#C5A059] transition-all",
						style: { width: `${progress}%` }
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm font-semibold text-[#0F172A]",
						children: current.name
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-mono text-slate-500 mt-0.5",
						children: current.phone_normalized || current.phone || "Nomor belum diisi"
					})] }), /* @__PURE__ */ import_jsx_runtime.jsx(GuestStatusText, { status: current.status })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("pre", {
					className: "p-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[180px] overflow-y-auto",
					children: msg
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: async () => {
							window.open(waUrl, "_blank", "noopener,noreferrer");
							await onUpdateStatus(current.guest_id, "WA_OPENED", "WHATSAPP", "Dibuka dari antrean kirim bertahap.");
						},
						className: "min-h-[44px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(MessageCircle, { className: "w-4 h-4 text-[#E4C680]" }), "Buka WhatsApp"]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: async () => {
							await onUpdateStatus(current.guest_id, "SENT_CONFIRMED", "MANUAL", "Dikonfirmasi terkirim dari kirim bertahap.");
							if (idx < guests.length - 1) setIdx(idx + 1);
						},
						className: "min-h-[44px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "w-4 h-4" }), "Konfirmasi & Lanjut"]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between pt-3 border-t border-slate-200",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							disabled: idx === 0,
							onClick: () => setIdx(idx - 1),
							className: "inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, { className: "w-4 h-4" }), "Sebelumnya"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: async () => {
								const ok = await copyToClipboard(msg);
								onNotify(ok ? "Pesan disalin." : "Gagal menyalin.", ok ? "success" : "error");
							},
							className: "text-xs font-semibold text-[#9E7A34] hover:underline cursor-pointer",
							children: "Salin Pesan"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							disabled: idx >= guests.length - 1,
							onClick: () => setIdx(idx + 1),
							className: "inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer",
							children: ["Berikutnya", /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "w-4 h-4" })]
						})
					]
				})
			]
		})
	});
}
// src/components/ProjectDetailView.tsx
var TABS = [
	{
		id: "all_guests",
		label: "Daftar Tamu"
	},
	{
		id: "overview",
		label: "Ringkasan"
	},
	{
		id: "templates",
		label: "Link & Pesan"
	},
	{
		id: "logs",
		label: "Riwayat"
	},
	{
		id: "settings",
		label: "Pengaturan"
	}
];
var PIE_COLORS = [
	"#15803D",
	"#B89146",
	"#64748B",
	"#B91C1C"
];
function ProjectDetailView({ project, guests, templates, logs, onBack, onSaveProject, onDeleteProject, onDuplicateProject, onSaveGuest, onBulkCreateGuests, onDeleteGuest, onUpdateGuestStatus, onBulkUpdateGuestStatus, onSaveTemplate, onSyncGuestsFromSheet, onNotify }) {
	const [activeTab, setActiveTab] = import_react.useState("all_guests");
	const [query, setQuery] = import_react.useState("");
	const [statusFilter, setStatusFilter] = import_react.useState("ALL");
	const [selectedIds, setSelectedIds] = import_react.useState(/* @__PURE__ */ new Set());
	const [editingGuest, setEditingGuest] = import_react.useState(null);
	const [detailGuestId, setDetailGuestId] = import_react.useState(null);
	const [deletingGuest, setDeletingGuest] = import_react.useState(null);
	const [deletingProject, setDeletingProject] = import_react.useState(false);
	const [batchGuests, setBatchGuests] = import_react.useState(null);
	const [importing, setImporting] = import_react.useState(false);
	const [syncingSheet, setSyncingSheet] = import_react.useState(false);
	const fileRef = import_react.useRef(null);
	const [tplBaseUrl, setTplBaseUrl] = import_react.useState(project.base_url);
	const [tplParam, setTplParam] = import_react.useState(project.url_param);
	const [tplMode, setTplMode] = import_react.useState(project.url_mode);
	const [tplBody, setTplBody] = import_react.useState(project.wa_template);
	const [sampleName, setSampleName] = import_react.useState("Bpk. H. Gunawan & Keluarga");
	const [savingTpl, setSavingTpl] = import_react.useState(false);
	const [editProject, setEditProject] = import_react.useState(project);
	const [savingSettings, setSavingSettings] = import_react.useState(false);
	const projectGuests = import_react.useMemo(() => guests.filter((g) => g.project_id === project.project_id), [guests, project.project_id]);
	const projectLogs = import_react.useMemo(() => logs.filter((l) => l.project_id === project.project_id), [logs, project.project_id]);
	const stats = import_react.useMemo(() => computeProjectStats(guests, project.project_id), [guests, project.project_id]);
	const detailGuest = detailGuestId ? projectGuests.find((g) => g.guest_id === detailGuestId) || null : null;
	const displayedGuests = import_react.useMemo(() => {
		return projectGuests.filter((g) => {
			if (statusFilter === "PENDING" && g.status === "SENT_CONFIRMED") return false;
			if (statusFilter !== "ALL" && statusFilter !== "PENDING" && g.status !== statusFilter) return false;
			const q = query.trim().toLowerCase();
			if (!q) return true;
			return g.name.toLowerCase().includes(q) || g.phone.toLowerCase().includes(q) || g.phone_normalized.toLowerCase().includes(q) || g.group_label.toLowerCase().includes(q);
		});
	}, [
		projectGuests,
		statusFilter,
		query
	]);
	const toggleSelect = (id) => {
		const next = new Set(selectedIds);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		setSelectedIds(next);
	};
	const toggleSelectAll = () => {
		if (displayedGuests.length > 0 && displayedGuests.every((g) => selectedIds.has(g.guest_id))) setSelectedIds(/* @__PURE__ */ new Set());
		else setSelectedIds(new Set(displayedGuests.map((g) => g.guest_id)));
	};
	const handleImportFile = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setImporting(true);
		try {
			const rows = await parseGuestsFromFile(file);
			const now = (/* @__PURE__ */ new Date()).toISOString();
			const newGuests = rows.map((r) => {
				const token = generateGuestToken(10);
				return {
					guest_id: generateId("gst"),
					project_id: project.project_id,
					name: r.name,
					phone: r.phone,
					phone_normalized: normalizePhone(r.phone),
					group_label: r.group_label,
					token,
					personal_url: buildPersonalUrl(project.base_url, project.url_param, project.url_mode, r.name, token),
					status: "PENDING",
					admin_note: r.admin_note,
					wa_open_count: 0,
					last_wa_opened_at: "",
					sent_confirmed_at: "",
					created_at: now,
					updated_at: now
				};
			});
			await onBulkCreateGuests(project.project_id, newGuests);
		} catch (err) {
			onNotify(err instanceof Error ? err.message : "Gagal membaca file impor.", "error");
		} finally {
			setImporting(false);
		}
	};
	const handleQuickWa = async (g) => {
		const url = buildPersonalUrl(project.base_url, project.url_param, project.url_mode, g.name, g.token);
		const msg = renderWhatsAppMessage(project.wa_template, {
			nama_tamu: g.name,
			nama_proyek: project.project_name,
			nama_klien: project.client_name,
			jenis_acara: project.event_type,
			tanggal_acara: formatShortDate(project.event_date),
			link_undangan: url,
			token: g.token,
			grup: g.group_label
		});
		window.open(buildWaMeUrl(g.phone, msg), "_blank", "noopener,noreferrer");
		await onUpdateGuestStatus(g.guest_id, "WA_OPENED", "WHATSAPP", "WhatsApp dibuka dari daftar tamu proyek.");
	};
	const pieData = [
		{
			name: "Terkonfirmasi",
			value: stats.confirmed
		},
		{
			name: "WA Dibuka",
			value: stats.waOpened
		},
		{
			name: "Belum Dikirim",
			value: stats.pending
		},
		{
			name: "Gagal",
			value: stats.failed
		}
	].filter((d) => d.value > 0);
	const previewPersonalUrl = buildPersonalUrl(tplBaseUrl, tplParam, tplMode, sampleName, "Ab3k9Zp2Qx");
	const previewWaMsg = renderWhatsAppMessage(tplBody, {
		nama_tamu: sampleName,
		nama_proyek: project.project_name,
		nama_klien: project.client_name,
		jenis_acara: project.event_type,
		tanggal_acara: formatShortDate(project.event_date),
		link_undangan: previewPersonalUrl,
		token: "Ab3k9Zp2Qx",
		grup: "VIP"
	});
	const isGuestTableTab = activeTab === "all_guests" || activeTab === "unsent" || activeTab === "sent";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5 animate-ims-in",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1 min-w-0",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: onBack,
							className: "inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "w-3.5 h-3.5" }), "Kembali ke Daftar Proyek"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-baseline gap-x-3 gap-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-tight",
								children: project.project_name
							}), /* @__PURE__ */ import_jsx_runtime.jsx(ProjectStatusText, { status: project.status })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs text-slate-500",
							children: [
								project.client_name || "-",
								" · ",
								project.event_type,
								" · ",
								formatShortDate(project.event_date)
							]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex items-center gap-2 shrink-0",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => setEditingGuest("new"),
						className: "inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold whitespace-nowrap cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "w-4 h-4" }), "Tambah Tamu"]
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-xl bg-[#0F172A] text-white p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-5 gap-4 items-center",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] text-slate-400",
						children: "Total Tamu"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-mono text-2xl font-semibold tabular-nums",
						children: stats.total
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] text-slate-400",
						children: "Terkonfirmasi"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-mono text-2xl font-semibold text-emerald-400 tabular-nums",
						children: stats.confirmed
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] text-slate-400",
						children: "Belum Dikirim"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-mono text-2xl font-semibold text-[#E4C680] tabular-nums",
						children: stats.unsent
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] text-slate-400",
						children: "WA Dibuka"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-mono text-2xl font-semibold text-amber-300 tabular-nums",
						children: stats.waOpened
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "col-span-2 sm:col-span-1 space-y-1.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-baseline justify-between text-xs tabular-nums",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-slate-400",
								children: "Progres"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "font-mono font-semibold text-[#E4C680]",
								children: [stats.progress, "%"]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-2 w-full rounded-full bg-slate-700 overflow-hidden",
							children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-full rounded-full bg-[#C5A059] transition-all duration-300",
								style: { width: `${Math.min(100, stats.progress)}%` }
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "border-b border-slate-200 overflow-x-auto",
				children: /* @__PURE__ */ import_jsx_runtime.jsx("nav", {
					className: "flex items-center gap-1 min-w-max",
					"aria-label": "Tab detail proyek",
					children: TABS.map((t) => {
						const count = t.id === "all_guests" ? stats.total : null;
						return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => {
								setActiveTab(t.id);
								setSelectedIds(/* @__PURE__ */ new Set());
							},
							className: `px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${activeTab === t.id ? "border-[#0F172A] text-[#0F172A]" : "border-transparent text-slate-500 hover:text-[#0F172A]"}`,
							children: [t.label, count !== null && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "ml-1.5 font-mono text-[11px] text-slate-400 tabular-nums",
								children: count
							})]
						}, t.id);
					})
				})
			}),
			activeTab === "overview" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "grid grid-cols-2 lg:grid-cols-5 gap-3",
					children: [
						{
							label: "Total Tamu",
							value: stats.total,
							color: "text-[#0F172A]"
						},
						{
							label: "Terkonfirmasi",
							value: stats.confirmed,
							color: "text-emerald-700"
						},
						{
							label: "Belum Dikirim",
							value: stats.unsent,
							color: "text-[#9E7A34]"
						},
						{
							label: "WA Dibuka",
							value: stats.waOpened,
							color: "text-amber-700"
						},
						{
							label: "Progres",
							value: `${stats.progress}%`,
							color: "text-[#0F172A]"
						}
					].map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-xl border border-slate-200 bg-white p-4 space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] font-medium text-slate-500",
							children: item.label
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: `font-mono text-2xl font-semibold tabular-nums ${item.color}`,
							children: item.value
						})]
					}, item.label))
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 lg:grid-cols-3 gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 space-y-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-baseline justify-between",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "text-sm font-semibold text-[#0F172A]",
									children: "Progres Proyek"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "font-mono text-sm font-semibold text-[#0F172A] tabular-nums",
									children: [
										stats.confirmed,
										" / ",
										stats.total,
										" tamu (",
										stats.progress,
										"%)"
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-2.5 w-full rounded-full bg-slate-100 overflow-hidden",
								children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "h-full rounded-full bg-[#0F172A] transition-all",
									style: { width: `${Math.min(100, stats.progress)}%` }
								})
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-slate-500",
											children: "URL Base Undangan"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "font-mono text-[#0F172A] break-all",
											children: project.base_url || "Belum diatur"
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-slate-500",
											children: "Mode & Parameter URL"
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "font-mono text-[#0F172A]",
											children: [
												project.url_mode,
												" · ?",
												project.url_param,
												"="
											]
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "space-y-1 sm:col-span-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-slate-500",
											children: "Catatan Internal"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-slate-700 leading-relaxed",
											children: project.notes || "-"
										})]
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap gap-2 pt-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => {
										setStatusFilter("PENDING");
										setActiveTab("all_guests");
									},
									className: "min-h-[40px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold cursor-pointer",
									children: [
										"Lihat Belum Dikirim (",
										stats.unsent,
										")"
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => setActiveTab("templates"),
									className: "min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer",
									children: "Atur Template URL & WA"
								})]
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "text-sm font-semibold text-[#0F172A]",
								children: "Komposisi Status"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-slate-500",
								children: "Khusus proyek ini"
							})] }),
							pieData.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-slate-400 py-10 text-center",
								children: "Belum ada tamu"
							}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-[180px] w-full",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(ResponsiveContainer, {
									width: "100%",
									height: "100%",
									children: /* @__PURE__ */ import_jsx_runtime.jsxs(PieChart, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pie, {
										data: pieData,
										dataKey: "value",
										nameKey: "name",
										cx: "50%",
										cy: "50%",
										innerRadius: 45,
										outerRadius: 70,
										paddingAngle: 2,
										children: pieData.map((_, i) => /* @__PURE__ */ import_jsx_runtime.jsx(Cell, { fill: PIE_COLORS[i % PIE_COLORS.length] }, i))
									}), /* @__PURE__ */ import_jsx_runtime.jsx(Tooltip, { contentStyle: {
										backgroundColor: "#0F172A",
										border: "none",
										borderRadius: "8px",
										color: "#FFFFFF",
										fontSize: "12px"
									} })] })
								})
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-2 gap-2 text-xs text-slate-600 tabular-nums",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Terkonfirmasi: ", /* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: stats.confirmed })] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["WA Dibuka: ", /* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: stats.waOpened })] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Pending: ", /* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: stats.pending })] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Gagal: ", /* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: stats.failed })] })
								]
							})
						]
					})]
				})]
			}),
			isGuestTableTab && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit",
						children: [
							{
								id: "ALL",
								label: `Semua (${stats.total})`
							},
							{
								id: "PENDING",
								label: `Belum Dikirim (${stats.unsent})`
							},
							{
								id: "SENT_CONFIRMED",
								label: `Sudah Dikirim (${stats.confirmed})`
							},
							{
								id: "WA_OPENED",
								label: `WA Dibuka (${stats.waOpened})`
							},
							{
								id: "FAILED",
								label: `Gagal (${stats.failed})`
							}
						].map((chip) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => {
								setStatusFilter(chip.id);
								setSelectedIds(/* @__PURE__ */ new Set());
							},
							className: `px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums ${statusFilter === chip.id ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-600 hover:text-[#0F172A]"}`,
							children: chip.label
						}, chip.id))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-col lg:flex-row lg:items-center justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "relative flex-1 max-w-md",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "search",
								value: query,
								onChange: (e) => setQuery(e.target.value),
								placeholder: "Cari nama, nomor WA, atau grup...",
								className: "w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("input", {
									ref: fileRef,
									type: "file",
									accept: ".xlsx,.xls,.csv",
									onChange: handleImportFile,
									className: "hidden"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									disabled: syncingSheet,
									onClick: async () => {
										if (!project.target_sheet_url?.trim()) {
											setActiveTab("settings");
											onNotify("Isi Link Google Spreadsheet Undangan terlebih dahulu di tab Pengaturan.", "default");
											return;
										}
										setSyncingSheet(true);
										try {
											await onSyncGuestsFromSheet(project.project_id);
										} finally {
											setSyncingSheet(false);
										}
									},
									className: "inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-[#C5A059]/60 bg-[#FBF7EE] hover:bg-[#F7F0E1] text-xs font-semibold text-[#7A5D24] cursor-pointer disabled:opacity-60",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `w-3.5 h-3.5 ${syncingSheet ? "animate-spin" : ""}` }), syncingSheet ? "Menarik..." : "Ambil Tamu dari Sheet"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									disabled: importing,
									onClick: () => fileRef.current?.click(),
									className: "inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer disabled:opacity-60",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Upload, { className: "w-3.5 h-3.5" }), importing ? "Mengimpor..." : "Impor Excel/CSV"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: async () => {
										try {
											await exportGuestsToFile(project, projectGuests, "xlsx");
											onNotify("File Excel diunduh.", "success");
										} catch {
											onNotify("Gagal mengunduh file Excel.", "error");
										}
									},
									className: "inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "w-3.5 h-3.5" }), "Excel"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: async () => {
										try {
											await exportGuestsToFile(project, projectGuests, "csv");
											onNotify("File CSV diunduh.", "success");
										} catch {
											onNotify("Gagal mengunduh file CSV.", "error");
										}
									},
									className: "inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer",
									children: "CSV"
								})
							]
						})]
					}),
					selectedIds.size > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0F172A] text-white",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs font-semibold tabular-nums",
							children: [selectedIds.size, " tamu dipilih"]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => {
										const chosen = projectGuests.filter((g) => selectedIds.has(g.guest_id));
										if (chosen.length > 0) setBatchGuests(chosen);
									},
									className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C5A059] hover:bg-[#D4B26E] text-[#0F172A] text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(MessageCircle, { className: "w-3.5 h-3.5" }), "Kirim WA Bertahap"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: async () => {
										await onBulkUpdateGuestStatus(Array.from(selectedIds), "SENT_CONFIRMED", "Dikonfirmasi terkirim secara massal.");
										setSelectedIds(/* @__PURE__ */ new Set());
									},
									className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "w-3.5 h-3.5" }), "Tandai Terkonfirmasi"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => setSelectedIds(/* @__PURE__ */ new Set()),
									className: "px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer",
									children: "Batal"
								})
							]
						})]
					}),
					displayedGuests.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(EmptyState, {
						title: "Belum ada tamu di tampilan ini",
						description: "Tambahkan tamu secara manual atau impor daftar tamu sekaligus menggunakan file Excel (.xlsx) atau CSV.",
						actionLabel: "Tambah Tamu",
						onAction: () => setEditingGuest("new")
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "rounded-xl border border-slate-200 bg-white overflow-hidden",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "scroll-x-clean",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
								className: "w-full text-left text-sm min-w-[760px]",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
									className: "border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wide",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("th", {
											className: "pl-5 pr-2 py-3 w-10",
											children: /* @__PURE__ */ import_jsx_runtime.jsx("input", {
												type: "checkbox",
												"aria-label": "Pilih semua tamu",
												checked: displayedGuests.length > 0 && displayedGuests.every((g) => selectedIds.has(g.guest_id)),
												onChange: toggleSelectAll,
												className: "w-4 h-4 rounded accent-[#0F172A] cursor-pointer"
											})
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("th", {
											className: "px-3 py-3",
											children: "Tamu"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("th", {
											className: "px-3 py-3",
											children: "WhatsApp"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("th", {
											className: "px-3 py-3",
											children: "Status"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("th", {
											className: "px-3 py-3 text-right",
											children: "WA Dibuka"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("th", {
											className: "px-5 py-3 text-right",
											children: "Aksi"
										})
									]
								}) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
									className: "divide-y divide-slate-100",
									children: displayedGuests.map((g) => {
										const pUrl = buildPersonalUrl(project.base_url, project.url_param, project.url_mode, g.name, g.token);
										return /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
											className: "hover:bg-slate-50/70 transition-colors",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx("td", {
													className: "pl-5 pr-2 py-3",
													children: /* @__PURE__ */ import_jsx_runtime.jsx("input", {
														type: "checkbox",
														"aria-label": `Pilih ${g.name}`,
														checked: selectedIds.has(g.guest_id),
														onChange: () => toggleSelect(g.guest_id),
														className: "w-4 h-4 rounded accent-[#0F172A] cursor-pointer"
													})
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("td", {
													className: "px-3 py-3",
													children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
														type: "button",
														onClick: () => setDetailGuestId(g.guest_id),
														className: "text-left cursor-pointer group",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
															className: "font-semibold text-[#0F172A] group-hover:text-[#9E7A34]",
															children: g.name
														}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
															className: "text-[11px] text-slate-500",
															children: [
																g.group_label || "Umum",
																" ·",
																" ",
																/* @__PURE__ */ import_jsx_runtime.jsx("span", {
																	className: "font-mono",
																	children: g.token
																})
															]
														})]
													})
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("td", {
													className: "px-3 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap",
													children: g.phone_normalized || g.phone || "-"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("td", {
													className: "px-3 py-3",
													children: /* @__PURE__ */ import_jsx_runtime.jsx(GuestStatusText, { status: g.status })
												}),
												/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
													className: "px-3 py-3 text-right font-mono text-xs text-slate-600 tabular-nums",
													children: [g.wa_open_count, "x"]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("td", {
													className: "px-5 py-3",
													children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "flex items-center justify-end gap-1",
														children: [
															/* @__PURE__ */ import_jsx_runtime.jsx("button", {
																type: "button",
																title: "Salin link personal",
																"aria-label": `Salin link ${g.name}`,
																onClick: async () => {
																	if (!pUrl) {
																		onNotify("Atur URL base proyek terlebih dahulu.", "error");
																		return;
																	}
																	const ok = await copyToClipboard(pUrl);
																	onNotify(ok ? `Link ${g.name} disalin.` : "Gagal menyalin.", ok ? "success" : "error");
																},
																className: "min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer",
																children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5" })
															}),
															/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
																type: "button",
																title: "Buka WhatsApp",
																"aria-label": `Buka WhatsApp ${g.name}`,
																onClick: () => handleQuickWa(g),
																className: "min-h-[36px] px-2.5 inline-flex items-center gap-1 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap",
																children: [/* @__PURE__ */ import_jsx_runtime.jsx(MessageCircle, { className: "w-3.5 h-3.5 text-[#E4C680]" }), "WA"]
															}),
															g.status !== "SENT_CONFIRMED" && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
																type: "button",
																title: "Tandai terkirim",
																"aria-label": `Tandai ${g.name} terkirim`,
																onClick: () => onUpdateGuestStatus(g.guest_id, "SENT_CONFIRMED", "MANUAL", "Dikonfirmasi terkirim dari tabel tamu."),
																className: "min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-50 cursor-pointer",
																children: /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "w-4 h-4" })
															}),
															/* @__PURE__ */ import_jsx_runtime.jsx("button", {
																type: "button",
																title: "Detail tamu",
																"aria-label": `Detail ${g.name}`,
																onClick: () => setDetailGuestId(g.guest_id),
																className: "min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer",
																children: /* @__PURE__ */ import_jsx_runtime.jsx(Eye, { className: "w-4 h-4" })
															}),
															/* @__PURE__ */ import_jsx_runtime.jsx("button", {
																type: "button",
																title: "Edit tamu",
																"aria-label": `Edit ${g.name}`,
																onClick: () => setEditingGuest(g),
																className: "min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer",
																children: /* @__PURE__ */ import_jsx_runtime.jsx(PenLine, { className: "w-3.5 h-3.5" })
															}),
															/* @__PURE__ */ import_jsx_runtime.jsx("button", {
																type: "button",
																title: "Hapus tamu",
																"aria-label": `Hapus ${g.name}`,
																onClick: () => setDeletingGuest(g),
																className: "min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer",
																children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-3.5 h-3.5" })
															})
														]
													})
												})
											]
										}, g.guest_id);
									})
								})]
							})
						})
					})
				]
			}),
			activeTab === "templates" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-xl border border-slate-200 bg-white p-5 space-y-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-[#0F172A]",
							children: "Konfigurasi URL Base & Template WA"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "URL Base Undangan"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "url",
								value: tplBaseUrl,
								onChange: (e) => setTplBaseUrl(e.target.value),
								placeholder: "https://nama-undangan.github.io/proyek",
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Parameter URL"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: tplParam,
									onChange: (e) => setTplParam(e.target.value),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Mode Link"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
									value: tplMode,
									onChange: (e) => setTplMode(e.target.value),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "HYBRID",
											children: "Nama + Token"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "TOKEN",
											children: "Token Saja (Privasi)"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "PARAM",
											children: "Nama Saja"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "LEGACY_SHEET",
											children: "Token Rumus Sheet Lama (undangan 1 & 2)"
										})
									]
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Pesan WhatsApp"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "flex flex-wrap gap-1",
									children: [
										"{nama_tamu}",
										"{link_undangan}",
										"{tanggal_acara}"
									].map((v) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => setTplBody((prev) => `${prev} ${v}`),
										className: "px-2 py-0.5 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[10px] font-mono text-slate-600 cursor-pointer",
										children: ["+", v]
									}, v))
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
								rows: 7,
								value: tplBody,
								onChange: (e) => setTplBody(e.target.value),
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono leading-relaxed"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								disabled: savingTpl,
								onClick: async () => {
									if (tplBaseUrl.trim() && !isSafeHttpUrl(tplBaseUrl.trim())) {
										onNotify("URL base harus diawali https:// atau http://", "error");
										return;
									}
									setSavingTpl(true);
									try {
										await onSaveProject({
											...project,
											base_url: tplBaseUrl.trim().replace(/\/+$/, ""),
											url_param: tplParam.trim() || "to",
											url_mode: tplMode,
											wa_template: tplBody,
											updated_at: (/* @__PURE__ */ new Date()).toISOString()
										}, false);
									} finally {
										setSavingTpl(false);
									}
								},
								className: "min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60",
								children: savingTpl ? "Menyimpan..." : "Terapkan ke Proyek"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: async () => {
									await onSaveTemplate({
										template_id: generateId("tpl"),
										project_id: project.project_id,
										title: `Template ${project.project_name}`,
										base_url: tplBaseUrl.trim(),
										url_param: tplParam.trim() || "to",
										url_mode: tplMode,
										wa_body: tplBody,
										updated_at: (/* @__PURE__ */ new Date()).toISOString()
									});
								},
								className: "min-h-[42px] px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer",
								children: "Simpan ke Pustaka Template"
							})]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-xl border border-slate-200 bg-white p-5 space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
									className: "text-sm font-semibold text-[#0F172A]",
									children: "Pratinjau Langsung"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: sampleName,
									onChange: (e) => setSampleName(e.target.value),
									className: "px-2.5 py-1 rounded border border-slate-200 text-xs max-w-[180px]",
									"aria-label": "Nama contoh tamu"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] font-semibold text-slate-500",
									children: "Hasil URL Personal"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono text-xs text-[#0F172A] break-all",
									children: previewPersonalUrl || "Masukkan URL base yang valid (https://...)"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("pre", {
								className: "p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[240px] overflow-y-auto",
								children: previewWaMsg
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: async () => {
									const ok = await copyToClipboard(previewWaMsg);
									onNotify(ok ? "Pesan contoh disalin." : "Gagal menyalin pesan.", ok ? "success" : "error");
								},
								className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E7A34] hover:underline cursor-pointer",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5" }), "Salin Pesan Contoh"]
							})
						]
					}), templates.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-xl border border-slate-200 bg-white p-5 space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "text-sm font-semibold text-[#0F172A]",
							children: "Pustaka Template"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "divide-y divide-slate-100",
							children: templates.map((tpl) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "py-2.5 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-xs font-semibold text-[#0F172A] truncate",
										children: tpl.title
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-[11px] font-mono text-slate-500",
										children: [
											tpl.url_mode,
											" · ?",
											tpl.url_param,
											"="
										]
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => {
										setTplParam(tpl.url_param);
										setTplMode(tpl.url_mode);
										setTplBody(tpl.wa_body);
										if (tpl.base_url) setTplBaseUrl(tpl.base_url);
										onNotify(`Template "${tpl.title}" dimuat.`, "success");
									},
									className: "text-xs font-semibold text-[#9E7A34] hover:underline whitespace-nowrap cursor-pointer",
									children: "Pakai"
								})]
							}, tpl.template_id))
						})]
					})]
				})]
			}),
			activeTab === "logs" && (projectLogs.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(EmptyState, {
				title: "Belum ada riwayat pada proyek ini",
				description: "Aktivitas pengiriman WhatsApp, konfirmasi manual, dan perubahan tamu akan otomatis tercatat di sini."
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "rounded-xl border border-slate-200 bg-white overflow-hidden",
				children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "scroll-x-clean",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
						className: "w-full text-left text-xs min-w-[600px]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
							className: "border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-5 py-3",
									children: "Waktu"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3",
									children: "Aksi"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3",
									children: "Tamu"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-5 py-3",
									children: "Catatan"
								})
							]
						}) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
							className: "divide-y divide-slate-100",
							children: projectLogs.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-5 py-3 font-mono text-slate-500 whitespace-nowrap tabular-nums",
									children: formatDateTime(l.created_at)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3 font-semibold text-[#0F172A] whitespace-nowrap",
									children: LOG_ACTION_LABELS[l.action] || l.action
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3 text-[#0F172A]",
									children: l.guest_name || "-"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-5 py-3 text-slate-600",
									children: l.note || "-"
								})
							] }, l.log_id))
						})]
					})
				})
			})),
			activeTab === "settings" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-xl border border-slate-200 bg-white p-6 space-y-5 max-w-2xl",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-base font-semibold text-[#0F172A]",
						children: "Pengaturan Proyek"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1 sm:col-span-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Nama Proyek"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: editProject.project_name,
									onChange: (e) => setEditProject({
										...editProject,
										project_name: e.target.value
									}),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Nama Pelanggan"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: editProject.client_name,
									onChange: (e) => setEditProject({
										...editProject,
										client_name: e.target.value
									}),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Tanggal Acara"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "date",
									value: editProject.event_date,
									onChange: (e) => setEditProject({
										...editProject,
										event_date: e.target.value
									}),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Status Proyek"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
									value: editProject.status,
									onChange: (e) => setEditProject({
										...editProject,
										status: e.target.value
									}),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white",
									children: Object.keys(PROJECT_STATUS_LABELS).map((s) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: s,
										children: PROJECT_STATUS_LABELS[s]
									}, s))
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Jenis Acara"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: editProject.event_type,
									onChange: (e) => setEditProject({
										...editProject,
										event_type: e.target.value
									}),
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1 sm:col-span-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Link Google Spreadsheet Undangan (Sinkronisasi Otomatis)"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: editProject.target_sheet_url || "",
									onChange: (e) => setEditProject({
										...editProject,
										target_sheet_url: e.target.value
									}),
									placeholder: "https://docs.google.com/spreadsheets/d/.../edit",
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Nama Tab Daftar Tamu"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: editProject.target_sheet_tab || "DaftarTamu",
									onChange: (e) => setEditProject({
										...editProject,
										target_sheet_tab: e.target.value
									}),
									placeholder: "DaftarTamu",
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex items-end",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									disabled: syncingSheet || !project.target_sheet_url?.trim(),
									onClick: async () => {
										setSyncingSheet(true);
										try {
											await onSyncGuestsFromSheet(project.project_id);
										} finally {
											setSyncingSheet(false);
										}
									},
									className: "w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#C5A059]/60 bg-[#FBF7EE] hover:bg-[#F7F0E1] text-xs font-semibold text-[#7A5D24] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `w-3.5 h-3.5 ${syncingSheet ? "animate-spin" : ""}` }), syncingSheet ? "Menarik Data..." : "Tarik Tamu Sekarang"]
								})
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1 sm:col-span-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Catatan Internal"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
									rows: 3,
									value: editProject.notes,
									onChange: (e) => setEditProject({
										...editProject,
										notes: e.target.value
									}),
									className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
								})]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => onDuplicateProject(project.project_id),
								className: "min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer",
								children: "Duplikasi Proyek"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => setDeletingProject(true),
								className: "min-h-[40px] px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 cursor-pointer",
								children: "Hapus Proyek"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							disabled: savingSettings,
							onClick: async () => {
								if (editProject.target_sheet_url?.trim() && !isValidSpreadsheetRef(editProject.target_sheet_url.trim())) {
									onNotify("Link atau ID Google Spreadsheet tidak valid.", "error");
									return;
								}
								setSavingSettings(true);
								try {
									await onSaveProject({
										...editProject,
										updated_at: (/* @__PURE__ */ new Date()).toISOString()
									}, false);
								} finally {
									setSavingSettings(false);
								}
							},
							className: "min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold cursor-pointer disabled:opacity-60",
							children: savingSettings ? "Menyimpan..." : "Simpan Perubahan"
						})]
					})
				]
			}),
			editingGuest && /* @__PURE__ */ import_jsx_runtime.jsx(GuestFormModal, {
				project,
				guest: editingGuest === "new" ? null : editingGuest,
				onClose: () => setEditingGuest(null),
				onSave: onSaveGuest
			}),
			detailGuest && /* @__PURE__ */ import_jsx_runtime.jsx(GuestDetailModal, {
				project,
				guest: detailGuest,
				logs: projectLogs,
				onClose: () => setDetailGuestId(null),
				onUpdateStatus: onUpdateGuestStatus,
				onUpdateNote: async (g, note) => {
					await onSaveGuest({
						...g,
						admin_note: note,
						updated_at: (/* @__PURE__ */ new Date()).toISOString()
					}, false);
				},
				onNotify
			}),
			batchGuests && /* @__PURE__ */ import_jsx_runtime.jsx(BatchWhatsAppModal, {
				project,
				guests: batchGuests,
				onClose: () => setBatchGuests(null),
				onUpdateStatus: onUpdateGuestStatus,
				onNotify
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(ConfirmDialog, {
				open: Boolean(deletingGuest),
				onClose: () => setDeletingGuest(null),
				title: "Hapus Tamu?",
				description: `Tamu "${deletingGuest?.name || ""}" akan dihapus dari proyek ini.`,
				onConfirm: async () => {
					if (!deletingGuest) return;
					await onDeleteGuest(deletingGuest.guest_id);
					setDeletingGuest(null);
				}
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(ConfirmDialog, {
				open: deletingProject,
				onClose: () => setDeletingProject(false),
				title: "Hapus Proyek Ini?",
				description: `Proyek "${project.project_name}" beserta seluruh ${stats.total} tamu akan dihapus permanen.`,
				confirmLabel: "Ya, Hapus Proyek",
				onConfirm: async () => {
					await onDeleteProject(project.project_id);
					setDeletingProject(false);
					onBack();
				}
			})
		]
	});
}
export { ProjectDetailView as default };
