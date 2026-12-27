import { A as require_react, N as __toESM, S as require_jsx_runtime, _ as isSafeHttpUrl, a as ProjectStatusText, i as Modal, m as formatShortDate, n as EmptyState, s as PROJECT_STATUS_LABELS, t as ConfirmDialog, u as computeProjectStats, v as isValidSpreadsheetRef, w as Plus } from "./index-CrKKHuoc.js";
import { t as ArrowRight } from "./arrow-right-DlD_FaRH.js";
import { t as Copy } from "./copy-QO5zbM45.js";
import { n as PenLine, t as Trash2 } from "./trash-2-DSeTHdyr.js";
import { t as Search } from "./search-BaPXg_S5.js";
// src/components/ProjectsView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var STATUS_FILTERS = [
	{
		value: "ALL",
		label: "Semua"
	},
	{
		value: "ACTIVE",
		label: "Aktif"
	},
	{
		value: "DRAFT",
		label: "Draf"
	},
	{
		value: "COMPLETED",
		label: "Selesai"
	},
	{
		value: "ARCHIVED",
		label: "Arsip"
	}
];
function ProjectsView({ projects, guests, defaultWaTemplate, onOpenProject, onSaveProject, onDeleteProject, onDuplicateProject }) {
	const [query, setQuery] = import_react.useState("");
	const [statusFilter, setStatusFilter] = import_react.useState("ALL");
	const [editing, setEditing] = import_react.useState(null);
	const [deleting, setDeleting] = import_react.useState(null);
	const [busy, setBusy] = import_react.useState(false);
	const filtered = projects.filter((p) => {
		if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
		const q = query.trim().toLowerCase();
		if (!q) return true;
		return p.project_name.toLowerCase().includes(q) || p.client_name.toLowerCase().includes(q) || p.event_type.toLowerCase().includes(q);
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5 animate-ims-in",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col md:flex-row md:items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative flex-1 max-w-md",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "search",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Cari nama proyek, pelanggan, atau jenis acara...",
						className: "w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm text-[#0F172A] placeholder:text-slate-400"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto",
						children: STATUS_FILTERS.map((f) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => setStatusFilter(f.value),
							className: `px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${statusFilter === f.value ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-600 hover:text-[#0F172A]"}`,
							children: f.label
						}, f.value))
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => setEditing({
							project: null,
							isNew: true
						}),
						className: "inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "w-4 h-4" }), "Tambah Proyek"]
					})]
				})]
			}),
			filtered.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(EmptyState, {
				title: projects.length === 0 ? "Belum ada proyek undangan" : "Proyek tidak ditemukan",
				description: projects.length === 0 ? "Tambahkan proyek undangan digital pertama Anda untuk mulai mengelola tamu dan pengiriman WhatsApp." : "Coba ubah kata kunci pencarian atau pilih filter status lain.",
				actionLabel: projects.length === 0 ? "Tambah Proyek" : void 0,
				onAction: projects.length === 0 ? () => setEditing({
					project: null,
					isNew: true
				}) : void 0
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4",
				children: filtered.map((p) => {
					const st = computeProjectStats(guests, p.project_id);
					return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
						className: "rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-[#C5A059]/70 transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
												className: "text-[11px] font-medium text-slate-500",
												children: [
													p.event_type,
													" · ",
													formatShortDate(p.event_date)
												]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
												className: "text-base font-semibold text-[#0F172A] mt-0.5 truncate",
												children: p.project_name
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-xs text-slate-600 mt-0.5 truncate",
												children: p.client_name || "Pelanggan belum diisi"
											})
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsx(ProjectStatusText, { status: p.status })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 tabular-nums",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[11px] text-slate-500",
											children: "Total"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "font-mono text-base font-semibold text-[#0F172A]",
											children: st.total
										})] }),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[11px] text-slate-500",
											children: "Terkirim"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "font-mono text-base font-semibold text-emerald-700",
											children: st.confirmed
										})] }),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[11px] text-slate-500",
											children: "Belum"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "font-mono text-base font-semibold text-[#9E7A34]",
											children: st.unsent
										})] })
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center justify-between text-xs tabular-nums",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-slate-500",
											children: "Progres Pengiriman"
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-mono font-semibold text-[#0F172A]",
											children: [st.progress, "%"]
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "h-1.5 w-full rounded-full bg-slate-100 overflow-hidden",
										children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "h-full rounded-full bg-[#0F172A] transition-all duration-300",
											style: { width: `${Math.min(100, st.progress)}%` }
										})
									})]
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-2 pt-3 border-t border-slate-100",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-1",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => setEditing({
											project: p,
											isNew: false
										}),
										title: "Edit proyek",
										"aria-label": `Edit ${p.project_name}`,
										className: "min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(PenLine, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => onDuplicateProject(p.project_id),
										title: "Duplikasi proyek",
										"aria-label": `Duplikasi ${p.project_name}`,
										className: "min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => setDeleting(p),
										title: "Hapus proyek",
										"aria-label": `Hapus ${p.project_name}`,
										className: "min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-4 h-4" })
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => onOpenProject(p.project_id),
								className: "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Detail" }), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "w-3.5 h-3.5" })]
							})]
						})]
					}, p.project_id);
				})
			}),
			editing && /* @__PURE__ */ import_jsx_runtime.jsx(ProjectFormModal, {
				project: editing.project,
				isNew: editing.isNew,
				defaultWaTemplate,
				onClose: () => setEditing(null),
				onSubmit: async (proj) => {
					await onSaveProject(proj, editing.isNew);
					setEditing(null);
				}
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(ConfirmDialog, {
				open: Boolean(deleting),
				onClose: () => setDeleting(null),
				loading: busy,
				title: "Hapus Proyek?",
				description: `Proyek "${deleting?.project_name || ""}" beserta seluruh daftar tamunya akan dihapus permanen.`,
				confirmLabel: "Ya, Hapus Proyek",
				onConfirm: async () => {
					if (!deleting) return;
					setBusy(true);
					try {
						await onDeleteProject(deleting.project_id);
						setDeleting(null);
					} finally {
						setBusy(false);
					}
				}
			})
		]
	});
}
function ProjectFormModal({ project, isNew, defaultWaTemplate, onClose, onSubmit }) {
	const [name, setName] = import_react.useState(project?.project_name || "");
	const [clientName, setClientName] = import_react.useState(project?.client_name || "");
	const [clientPhone, setClientPhone] = import_react.useState(project?.client_phone || "");
	const [eventType, setEventType] = import_react.useState(project?.event_type || "Pernikahan");
	const [eventDate, setEventDate] = import_react.useState(project?.event_date || "");
	const [status, setStatus] = import_react.useState(project?.status || "ACTIVE");
	const [baseUrl, setBaseUrl] = import_react.useState(project?.base_url || "");
	const [urlParam, setUrlParam] = import_react.useState(project?.url_param || "to");
	const [urlMode, setUrlMode] = import_react.useState(project?.url_mode || "HYBRID");
	const [targetSheetUrl, setTargetSheetUrl] = import_react.useState(project?.target_sheet_url || "");
	const [targetSheetTab, setTargetSheetTab] = import_react.useState(project?.target_sheet_tab || "DaftarTamu");
	const [waTemplate, setWaTemplate] = import_react.useState(project?.wa_template || defaultWaTemplate);
	const [notes, setNotes] = import_react.useState(project?.notes || "");
	const [error, setError] = import_react.useState("");
	const [saving, setSaving] = import_react.useState(false);
	const handleSave = async (e) => {
		e.preventDefault();
		setError("");
		if (!name.trim()) {
			setError("Nama proyek wajib diisi.");
			return;
		}
		if (baseUrl.trim() && !isSafeHttpUrl(baseUrl.trim())) {
			setError("URL base harus diawali https:// atau http://");
			return;
		}
		if (targetSheetUrl.trim() && !isValidSpreadsheetRef(targetSheetUrl.trim())) {
			setError("Link atau ID Google Spreadsheet tidak valid.");
			return;
		}
		setSaving(true);
		try {
			const now = (/* @__PURE__ */ new Date()).toISOString();
			await onSubmit({
				project_id: project?.project_id || `prj_${Date.now().toString(36)}`,
				project_name: name.trim(),
				client_name: clientName.trim(),
				client_phone: clientPhone.trim(),
				event_type: eventType.trim() || "Pernikahan",
				event_date: eventDate,
				status,
				base_url: baseUrl.trim().replace(/\/+$/, ""),
				url_param: urlParam.trim() || "to",
				url_mode: urlMode,
				target_sheet_url: targetSheetUrl.trim(),
				target_sheet_tab: targetSheetTab.trim() || "DaftarTamu",
				wa_template: waTemplate.trim() || defaultWaTemplate,
				notes: notes.trim(),
				created_at: project?.created_at || now,
				updated_at: now
			});
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(Modal, {
		open: true,
		onClose,
		title: isNew ? "Tambah Proyek Undangan" : "Edit Proyek Undangan",
		subtitle: "URL base disimpan di database Google Sheets agar mudah diubah kapan saja.",
		maxWidth: "max-w-2xl",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			onSubmit: handleSave,
			className: "space-y-4",
			children: [
				error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium",
					children: error
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1 sm:col-span-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "Nama Proyek *"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "text",
								required: true,
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "Contoh: Pernikahan Hendra & Aulia",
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
								value: clientName,
								onChange: (e) => setClientName(e.target.value),
								placeholder: "Nama klien / pemesan",
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "No. WA Pelanggan"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "tel",
								value: clientPhone,
								onChange: (e) => setClientPhone(e.target.value),
								placeholder: "0812...",
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "Jenis Acara"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								value: eventType,
								onChange: (e) => setEventType(e.target.value),
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "Pernikahan",
										children: "Pernikahan"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "Khitanan",
										children: "Khitanan"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "Ulang Tahun",
										children: "Ulang Tahun"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "Korporat",
										children: "Korporat"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "Syukuran",
										children: "Syukuran"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "Lainnya",
										children: "Lainnya"
									})
								]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "Tanggal Acara"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "date",
								value: eventDate,
								onChange: (e) => setEventDate(e.target.value),
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "Status Proyek"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
								value: status,
								onChange: (e) => setStatus(e.target.value),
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
								children: "Mode URL Personal"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								value: urlMode,
								onChange: (e) => setUrlMode(e.target.value),
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "HYBRID",
										children: "Nama + Token Unik (Disarankan)"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "TOKEN",
										children: "Token Unik Saja (Privasi)"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "PARAM",
										children: "Parameter Nama Saja"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "LEGACY_SHEET",
										children: "Token Rumus Sheet Lama (undangan 1 & 2)"
									})
								]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1 sm:col-span-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "URL Base Undangan"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "url",
								value: baseUrl,
								onChange: (e) => setBaseUrl(e.target.value),
								placeholder: "https://nama-undangan.github.io/hendra-aulia",
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "Nama Parameter URL"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "text",
								value: urlParam,
								onChange: (e) => setUrlParam(e.target.value),
								placeholder: "to",
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "Nama Tab Daftar Tamu (Sheet Tujuan)"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "text",
								value: targetSheetTab,
								onChange: (e) => setTargetSheetTab(e.target.value),
								placeholder: "DaftarTamu",
								className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1 sm:col-span-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Link Google Spreadsheet Undangan (Opsional — Sinkronisasi Otomatis)"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: targetSheetUrl,
									onChange: (e) => setTargetSheetUrl(e.target.value),
									placeholder: "https://docs.google.com/spreadsheets/d/.../edit",
									className: "w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-[11px] text-slate-500",
									children: [
										"Tempel link atau ID Spreadsheet undangan lama agar tamu bisa ditarik otomatis & penambahan tamu baru langsung masuk ke tab ",
										/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: targetSheetTab || "DaftarTamu" }),
										"."
									]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1 sm:col-span-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-semibold text-[#0F172A]",
									children: "Template Pesan WhatsApp"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
									rows: 5,
									value: waTemplate,
									onChange: (e) => setWaTemplate(e.target.value),
									className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono leading-relaxed"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-[11px] text-slate-500",
									children: [
										"Variabel tersedia: ",
										/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "{nama_tamu}" }),
										", ",
										/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "{nama_proyek}" }),
										",",
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "{jenis_acara}" }),
										", ",
										/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "{tanggal_acara}" }),
										",",
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "{link_undangan}" }),
										", ",
										/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "{token}" })
									]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1 sm:col-span-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-semibold text-[#0F172A]",
								children: "Catatan Internal"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
								rows: 2,
								value: notes,
								onChange: (e) => setNotes(e.target.value),
								placeholder: "Catatan progres untuk admin...",
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
							})]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: onClose,
						className: "min-h-[42px] px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer",
						children: "Batal"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "submit",
						disabled: saving,
						className: "min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold cursor-pointer disabled:opacity-60",
						children: saving ? "Menyimpan..." : isNew ? "Simpan Proyek" : "Simpan Perubahan"
					})]
				})
			]
		})
	});
}
export { ProjectFormModal, ProjectsView as default };
