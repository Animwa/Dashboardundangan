import { A as require_react, N as __toESM, S as require_jsx_runtime, n as EmptyState, o as LOG_ACTION_LABELS, p as formatDateTime } from "./index-CrKKHuoc.js";
import { t as Search } from "./search-BaPXg_S5.js";
// src/components/ActivityView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function ActivityView({ logs, projects, onOpenProject }) {
	const [query, setQuery] = import_react.useState("");
	const [actionFilter, setActionFilter] = import_react.useState("ALL");
	const [projectFilter, setProjectFilter] = import_react.useState("ALL");
	const projectMap = new Map(projects.map((p) => [p.project_id, p]));
	const filtered = logs.filter((log) => {
		if (actionFilter !== "ALL" && log.action !== actionFilter) return false;
		if (projectFilter !== "ALL" && log.project_id !== projectFilter) return false;
		const q = query.trim().toLowerCase();
		if (!q) return true;
		return log.guest_name.toLowerCase().includes(q) || log.note.toLowerCase().includes(q) || (projectMap.get(log.project_id)?.project_name || "").toLowerCase().includes(q);
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5 animate-ims-in",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex flex-col md:flex-row gap-3",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative flex-1 max-w-md",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "search",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Cari tamu, proyek, atau catatan aktivitas...",
						className: "w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
					value: projectFilter,
					onChange: (e) => setProjectFilter(e.target.value),
					className: "min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#0F172A]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
						value: "ALL",
						children: "Semua Proyek"
					}), projects.map((p) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
						value: p.project_id,
						children: p.project_name
					}, p.project_id))]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
					value: actionFilter,
					onChange: (e) => setActionFilter(e.target.value),
					className: "min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#0F172A]",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "ALL",
							children: "Semua Aksi"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "WA_OPENED",
							children: "WhatsApp Dibuka"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "SENT_CONFIRMED",
							children: "Terkirim Dikonfirmasi"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "MARKED_FAILED",
							children: "Ditandai Gagal"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "GUEST_IMPORTED",
							children: "Impor Tamu"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "PROJECT_CREATED",
							children: "Proyek Dibuat"
						})
					]
				})
			]
		}), filtered.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(EmptyState, {
			title: "Belum ada riwayat aktivitas",
			description: "Setiap aksi penambahan proyek, impor tamu, pembukaan WhatsApp, dan konfirmasi terkirim akan tercatat otomatis di tab SEND_LOGS."
		}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "rounded-xl border border-slate-200 bg-white overflow-hidden",
			children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "scroll-x-clean",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
					className: "w-full text-left text-sm min-w-[680px]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
						className: "border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wide",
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
								children: "Tamu / Subjek"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3",
								children: "Proyek"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-5 py-3",
								children: "Catatan"
							})
						]
					}) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
						className: "divide-y divide-slate-100",
						children: filtered.map((log) => {
							const prj = projectMap.get(log.project_id);
							return /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
								className: "hover:bg-slate-50/70",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-5 py-3 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums",
										children: formatDateTime(log.created_at)
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-xs font-semibold text-[#0F172A] whitespace-nowrap",
										children: LOG_ACTION_LABELS[log.action] || log.action
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-xs font-medium text-[#0F172A]",
										children: log.guest_name || "-"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-xs",
										children: prj ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => onOpenProject(prj.project_id),
											className: "text-[#9E7A34] hover:underline font-medium cursor-pointer",
											children: prj.project_name
										}) : /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-slate-400",
											children: "Sistem"
										})
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-5 py-3 text-xs text-slate-600",
										children: log.note || "-"
									})
								]
							}, log.log_id);
						})
					})]
				})
			})
		})]
	});
}
export { ActivityView as default };
