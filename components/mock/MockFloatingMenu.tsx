"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
    AlertTriangle,
    CalendarClock,
    CheckCircle2,
    Clock,
    Compass,
    FileCheck2,
    FileText,
    FlaskConical,
    GripHorizontal,
    Pause,
    Play,
    Rocket,
    RotateCcw,
    Sliders,
    Trash2,
    User,
    Wrench,
    X,
} from "lucide-react";
import { toast } from "sonner";
import {
    isMockMode,
    MOCK_TIME_CAMP_START,
    MOCK_TIME_END_REGIS,
    MOCK_TIME_SHOW_PRERESULT,
    MOCK_TIME_SHOW_RESULT,
    MOCK_TIME_START_REGIS,
} from "@/lib/mock-config";
import { MockScenario, useMock } from "@/contexts/MockContext";
import { MockFileType, MockResultStatus } from "@/mock/MockData";

type TabKey = "status" | "docs" | "time" | "other";
type DockCorner = "tl" | "tr" | "bl" | "br";

const DOCK_MARGIN = 12;
const KEYBOARD_STEP = 15;
const DRAG_THRESHOLD = 4;

// Minimal valid PDF data URL for offline PDF upload preview testing
const MOCK_PDF_DATA_URL =
    "data:application/pdf;base64,JVBERi0xLjAKMSAwIG9iago8PC9UeXBlL0NhdGFsb2cvUGFnZXMgMiAwIFI+PgplbmRvYmoKMiAwIG9iago8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PgplbmRvYmoKMyAwIG9iago8PC9UeXBlL1BhZ2UvTWVkaWFCb3hbMCAwIDMwMCAxNDRdL1BhcmVudCAyIDAgUi9SZXNvdXJjZXM8PC9Gb250PDwvRjEgNCAwIFI+Pj4+L0NvbnRlbnRzIDUgMCBSPj4KZW5kb2JqCjQgMCBvYmoKPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTEvQmFzZUZvbnQvSGVsdmV0aWNhPj4KZW5kb2JqCjUgMCBvYmoKPDwvTGVuZ3RoIDQ0Pj4Kc3RyZWFtCkJUCi9GMSAyNCBUZgo0MCA3MCBUZAooQ29tQ2FtcCAzNyBNb2NrIFBERikgVGoKRVQKZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE1IDAwMDAwIG4gCjAwMDAwMDAyNDEgMDAwMDAgbiAKMDAwMDAwMDMxMSAwMDAwMCBuIAp0cmFpbGVyCjw8L1NpemUgNi9Sb290IDEgMCBSPj4Kc3RhcnR4cmVmCjQwNQolJUVPRg==";

const DOC_ITEMS: { type: MockFileType; label: string; allowPdf: boolean; defaultImg: string }[] = [
    { type: "file_face", label: "รูปถ่ายหน้าตรง", allowPdf: false, defaultImg: "/gooseNick.png" },
    { type: "file_national_id", label: "สำเนาบัตรประชาชน", allowPdf: true, defaultImg: "/Comcamp-Logo.png" },
    { type: "file_pp_1", label: "ปพ.1", allowPdf: true, defaultImg: "/Comcamp-Logo.png" },
    { type: "file_pp_7", label: "ปพ.7", allowPdf: true, defaultImg: "/Comcamp-Logo.png" },
    { type: "file_parent_permission", label: "เอกสารขออนุญาตผู้ปกครอง", allowPdf: true, defaultImg: "/Comcamp-Logo.png" },
    { type: "payment_evidence", label: "สลิปโอนเงินมัดจำ", allowPdf: false, defaultImg: "/Comcamp-Logo.png" },
];

const SCENARIO_PRESETS: { id: MockScenario; label: string; color: string }[] = [
    { id: "incomplete", label: "Incomplete", color: "bg-slate-700 hover:bg-slate-600" },
    { id: "ready", label: "Ready", color: "bg-emerald-700/80 hover:bg-emerald-600" },
    { id: "submitted", label: "Submitted", color: "bg-amber-700/80 hover:bg-amber-600" },
    { id: "expired", label: "Expired", color: "bg-red-800/80 hover:bg-red-700" },
    { id: "preresult", label: "Pre-Result", color: "bg-indigo-700/80 hover:bg-indigo-600" },
    { id: "countdown_10s", label: "10s Countdown", color: "bg-purple-700/80 hover:bg-purple-600" },
    { id: "result_pass", label: "Pass", color: "bg-green-700/80 hover:bg-green-600" },
    { id: "result_reserve", label: "Reserve", color: "bg-yellow-700/80 hover:bg-yellow-600" },
    { id: "result_fail", label: "Fail", color: "bg-rose-800/80 hover:bg-rose-700" },
    { id: "confirmed", label: "Confirmed", color: "bg-sky-700/80 hover:bg-sky-600" },
    { id: "no_app", label: "No App", color: "bg-zinc-700 hover:bg-zinc-600" },
    { id: "logged_out", label: "Logged Out", color: "bg-neutral-700 hover:bg-neutral-600" },
];

const QUICK_ROUTES: { path: string; label: string }[] = [
    { path: "/", label: "/" },
    { path: "/signin", label: "/signin" },
    { path: "/application", label: "/application" },
    { path: "/application/register", label: "/register" },
    { path: "/application/question-regis", label: "/q-regis" },
    { path: "/application/question-academic", label: "/q-academic" },
    { path: "/application/question-aptitude", label: "/q-aptitude" },
    { path: "/application/file", label: "/file" },
    { path: "/application/result", label: "/result" },
    { path: "/coming-soon", label: "/coming-soon" },
];

const DELAY_PRESETS = [0, 300, 1000, 2500];

function toDatetimeLocalValue(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
        date.getHours()
    )}:${pad(date.getMinutes())}`;
}

function formatThaiClock(date: Date): string {
    try {
        return new Intl.DateTimeFormat("th-TH", {
            timeZone: "Asia/Bangkok",
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
        }).format(date);
    } catch {
        return date.toLocaleString("th-TH");
    }
}

export function MockFloatingMenu() {
    const mock = useMock();
    const router = useRouter();
    const pathname = usePathname();

    const [mounted, setMounted] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<TabKey>("status");
    const [showKeyHelp, setShowKeyHelp] = useState(false);
    const [announcement, setAnnouncement] = useState("");
    const [displayNow, setDisplayNow] = useState<Date>(new Date());

    // Position & Dragging state
    const containerRef = useRef<HTMLDivElement>(null);
    const handleRef = useRef<HTMLButtonElement>(null);
    const [dockedCorner, setDockedCorner] = useState<DockCorner | null>("br");
    const [isMac, setIsMac] = useState(false);
    const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const dragRef = useRef<{
        active: boolean;
        moved: boolean;
        startX: number;
        startY: number;
        offsetX: number;
        offsetY: number;
    }>({ active: false, moved: false, startX: 0, startY: 0, offsetX: 0, offsetY: 0 });
    const announceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const announce = useCallback((msg: string) => {
        setAnnouncement(msg);
        if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
        announceTimerRef.current = setTimeout(() => setAnnouncement(""), 1200);
    }, []);

    const clampPosition = useCallback((left: number, top: number) => {
        const viewportW = document.documentElement.clientWidth || window.innerWidth;
        const viewportH = document.documentElement.clientHeight || window.innerHeight;
        const rect = containerRef.current?.getBoundingClientRect();
        const w = rect?.width || 160;
        const h = rect?.height || 44;
        const maxLeft = Math.max(DOCK_MARGIN, viewportW - w - DOCK_MARGIN);
        const maxTop = Math.max(DOCK_MARGIN, viewportH - h - DOCK_MARGIN);
        return {
            left: Math.round(Math.max(DOCK_MARGIN, Math.min(left, maxLeft))),
            top: Math.round(Math.max(DOCK_MARGIN, Math.min(top, maxTop))),
        };
    }, []);

    const dockToCorner = useCallback(
        (corner: DockCorner) => {
            setDockedCorner(corner);
            setPos(null);
            const names: Record<DockCorner, string> = {
                tl: "ย้ายแผงควบคุม Mock ไปมุมบนซ้าย",
                tr: "ย้ายแผงควบคุม Mock ไปมุมบนขวา",
                bl: "ย้ายแผงควบคุม Mock ไปมุมล่างซ้าย",
                br: "ย้ายแผงควบคุม Mock ไปมุมล่างขวา",
            };
            announce(names[corner]);
        },
        [announce]
    );

    useEffect(() => {
        setMounted(true);
        setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));
    }, []);

    // Re-clamp free-positioned panel whenever size/content changes
    useLayoutEffect(() => {
        if (!mounted || !isMockMode || !mock || dockedCorner !== null || pos === null) return;
        const clamped = clampPosition(pos.left, pos.top);
        if (clamped.left !== pos.left || clamped.top !== pos.top) {
            setPos(clamped);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mounted, isOpen, activeTab, showKeyHelp, dockedCorner, mock]);

    useEffect(() => {
        if (!mounted || dockedCorner !== null) return;
        const reclamp = () => {
            setPos((prev) => (prev ? clampPosition(prev.left, prev.top) : prev));
        };
        window.addEventListener("resize", reclamp);
        window.visualViewport?.addEventListener("resize", reclamp);
        const el = containerRef.current;
        const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(reclamp) : null;
        if (el && ro) {
            ro.observe(el);
        }
        return () => {
            window.removeEventListener("resize", reclamp);
            window.visualViewport?.removeEventListener("resize", reclamp);
            ro?.disconnect();
        };
    }, [mounted, dockedCorner, clampPosition]);

    // Option/Alt + M or Ctrl + Shift + M shortcut (layout-independent via e.code)
    useEffect(() => {
        if (!mounted || !isMockMode) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.isComposing) return;
            const isAltM = e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyM";
            const isCtrlShiftM = e.ctrlKey && e.shiftKey && !e.metaKey && !e.altKey && e.code === "KeyM";
            if (isAltM || isCtrlShiftM) {
                e.preventDefault();
                setIsOpen((prev) => !prev);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [mounted]);

    // Live clock update inside the menu
    useEffect(() => {
        if (!mounted || !mock) return;
        setDisplayNow(mock.getCurrentTime());
        const timer = setInterval(() => {
            setDisplayNow(mock.getCurrentTime());
        }, 500);
        return () => clearInterval(timer);
    }, [mounted, mock, mock?.clockVersion, mock?.state.isTimePaused]);

    if (!isMockMode || !mock || !mounted) {
        return null;
    }

    const { state } = mock;
    const app = state.application;
    const stdStatus = app.std_status;

    const endRegisMs = new Date(MOCK_TIME_END_REGIS).getTime();
    const preResultMs = new Date(MOCK_TIME_SHOW_PRERESULT).getTime();
    const showResultMs = new Date(MOCK_TIME_SHOW_RESULT).getTime();
    const nowMs = displayNow.getTime();

    const isAfterResultTime = nowMs >= showResultMs;
    const isAfterEndRegis = nowMs >= endRegisMs;

    const getPhaseBadge = () => {
        if (!state.isLoggedIn) return { text: "Logged Out", cls: "bg-zinc-600/80 text-white" };
        if (!state.hasApplication) return { text: "No App", cls: "bg-zinc-600/80 text-white" };
        if (app.std_application_confirm) return { text: "Confirmed", cls: "bg-sky-600 text-white" };
        if (app.std_application_submit) {
            if (nowMs >= showResultMs) {
                return { text: `Result: ${app.std_application_result}`, cls: "bg-green-600 text-white" };
            }
            if (nowMs >= preResultMs) return { text: "Pre-Result", cls: "bg-indigo-600 text-white" };
            return { text: "Submitted", cls: "bg-amber-600 text-white" };
        }
        if (isAfterEndRegis && !state.bypassRegisterTime) {
            return { text: "Expired", cls: "bg-red-600 text-white" };
        }
        const allDone =
            stdStatus.std_status_info_done &&
            stdStatus.std_status_file_done &&
            stdStatus.std_status_regis_question_done &&
            stdStatus.std_status_acdemic_question_done &&
            stdStatus.std_status_academic_chaos_question_done;
        return allDone
            ? { text: "Ready", cls: "bg-emerald-600 text-white" }
            : { text: "Incomplete", cls: "bg-slate-600 text-white" };
    };

    const phase = getPhaseBadge();

    // Pointer drag handlers on dedicated handle button
    const onHandlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.button !== 0) return;
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        dragRef.current = {
            active: true,
            moved: false,
            startX: e.clientX,
            startY: e.clientY,
            offsetX: e.clientX - rect.left,
            offsetY: e.clientY - rect.top,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const onHandlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
        if (!dragRef.current.active || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        if (!dragRef.current.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        if (!dragRef.current.moved) {
            dragRef.current.moved = true;
            setIsDragging(true);
            setDockedCorner(null);
        }
        setPos(clampPosition(e.clientX - dragRef.current.offsetX, e.clientY - dragRef.current.offsetY));
    };

    const onHandleLostPointerCapture = () => {
        if (dragRef.current.moved) {
            announce("ย้ายตำแหน่งแผงควบคุม Mock แล้ว");
        }
        dragRef.current.active = false;
        dragRef.current.moved = false;
        setIsDragging(false);
    };

    const onHandleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
        let startLeft: number;
        let startTop: number;
        if (pos !== null) {
            startLeft = pos.left;
            startTop = pos.top;
        } else {
            const rect = containerRef.current?.getBoundingClientRect();
            if (!rect) return;
            startLeft = rect.left;
            startTop = rect.top;
        }
        let nextLeft = startLeft;
        let nextTop = startTop;
        let direction = "";
        if (e.key === "ArrowLeft") {
            nextLeft -= KEYBOARD_STEP;
            direction = "ไปทางซ้าย";
        } else if (e.key === "ArrowRight") {
            nextLeft += KEYBOARD_STEP;
            direction = "ไปทางขวา";
        } else if (e.key === "ArrowUp") {
            nextTop -= KEYBOARD_STEP;
            direction = "ขึ้นด้านบน";
        } else if (e.key === "ArrowDown") {
            nextTop += KEYBOARD_STEP;
            direction = "ลงด้านล่าง";
        } else {
            return;
        }
        e.preventDefault();
        setDockedCorner(null);
        setPos(clampPosition(nextLeft, nextTop));
        announce(`เลื่อนแผงควบคุม Mock ${direction}`);
    };

    const handleTimePreset = (label: string, dateMs: number) => {
        mock.setCustomTime(new Date(dateMs));
        toast.info(`ตั้งเวลาจำลอง: ${label}`);
    };

    const timePresets = [
        { label: "ก่อนเปิดรับสมัคร", ms: new Date(MOCK_TIME_START_REGIS).getTime() - 24 * 60 * 60 * 1000 },
        { label: "กำลังเปิดรับสมัคร", ms: new Date(MOCK_TIME_START_REGIS).getTime() + 2 * 24 * 60 * 60 * 1000 },
        { label: "ใกล้หมดเขต (30 วิ)", ms: endRegisMs - 30 * 1000 },
        { label: "ปิดรับสมัครแล้ว", ms: endRegisMs + 60 * 60 * 1000 },
        { label: "ช่วงนับถอยหลังผล", ms: preResultMs + 60 * 60 * 1000 },
        { label: "10 วิ ก่อนประกาศผล", ms: showResultMs - 10 * 1000 },
        { label: "ประกาศผลแล้ว", ms: showResultMs + 60 * 60 * 1000 },
        { label: "วันค่าย", ms: new Date(MOCK_TIME_CAMP_START).getTime() },
    ];

    const shortcutLabel = isMac ? "⌥M / ⌃⇧M" : "Alt+M";

    const positionStyle: React.CSSProperties =
        dockedCorner === "tl"
            ? { left: `${DOCK_MARGIN}px`, top: `${DOCK_MARGIN}px` }
            : dockedCorner === "tr"
              ? { right: `${DOCK_MARGIN}px`, top: `${DOCK_MARGIN}px` }
              : dockedCorner === "bl"
                ? { left: `${DOCK_MARGIN}px`, bottom: `${DOCK_MARGIN}px` }
                : dockedCorner === "br"
                  ? { right: `${DOCK_MARGIN}px`, bottom: `${DOCK_MARGIN}px` }
                  : pos
                    ? { left: `${pos.left}px`, top: `${pos.top}px` }
                    : { right: `${DOCK_MARGIN}px`, bottom: `${DOCK_MARGIN}px` };

    const handleButtonClass =
        "touch-none [-webkit-user-select:none] select-none flex items-center justify-center rounded-md p-1 text-slate-300 hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-secondary";

    return (
        <>
            <div className="sr-only" aria-live="polite">
                {announcement}
            </div>

            <div
                ref={containerRef}
                style={positionStyle}
                className="fixed z-[9999] font-bai_jamjuree text-white"
            >
                {!isOpen ? (
                    <div className="flex max-w-[calc(100vw-24px)] items-center gap-1 rounded-full border border-white/20 bg-twilight-indigo-950/90 px-1.5 py-1 shadow-2xl shadow-black/50 backdrop-blur-xl">
                        <button
                            ref={handleRef}
                            type="button"
                            aria-label="ลากเพื่อย้ายแผงควบคุม Mock ใช้ปุ่มลูกศรเพื่อเลื่อนตำแหน่ง"
                            onPointerDown={onHandlePointerDown}
                            onPointerMove={onHandlePointerMove}
                            onLostPointerCapture={onHandleLostPointerCapture}
                            onKeyDown={onHandleKeyDown}
                            className={`${handleButtonClass} ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
                            title="ลากเพื่อย้าย (หรือกดปุ่มลูกศร)"
                        >
                            <GripHorizontal className="size-4" />
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsOpen(true)}
                            className="flex cursor-pointer items-center gap-2 rounded-full px-2 py-1 text-xs font-bold transition hover:bg-white/10"
                            title={`เปิด Mock Control Menu (${shortcutLabel})`}
                        >
                            <FlaskConical className="size-4 text-theme-secondary" />
                            <span className="tracking-wide">MOCK</span>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${phase.cls}`}>
                                {phase.text}
                            </span>
                            {mock.isCustomTime && (
                                <span
                                    className="size-2 rounded-full bg-amber-400 ring-2 ring-amber-400/30"
                                    title="กำลังใช้เวลาจำลอง"
                                />
                            )}
                            {state.simulateError && (
                                <span
                                    className="size-2 rounded-full bg-red-500 ring-2 ring-red-500/30"
                                    title="เปิด Simulate API Error อยู่"
                                />
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="flex max-h-[min(82dvh,calc(100dvh-24px))] w-[370px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-white/20 bg-twilight-indigo-950/95 shadow-2xl shadow-black/60 backdrop-blur-xl">
                        {/* Header */}
                        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-twilight-indigo-900/90 px-3 py-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                                <button
                                    ref={handleRef}
                                    type="button"
                                    aria-label="ลากเพื่อย้ายแผงควบคุม Mock ใช้ปุ่มลูกศรเพื่อเลื่อนตำแหน่ง"
                                    onPointerDown={onHandlePointerDown}
                                    onPointerMove={onHandlePointerMove}
                                    onLostPointerCapture={onHandleLostPointerCapture}
                                    onKeyDown={onHandleKeyDown}
                                    className={`${handleButtonClass} shrink-0 ${
                                        isDragging ? "cursor-grabbing" : "cursor-grab"
                                    }`}
                                    title="ลากเพื่อย้าย (หรือกดปุ่มลูกศร)"
                                >
                                    <GripHorizontal className="size-4" />
                                </button>
                                <FlaskConical className="size-4 shrink-0 text-theme-secondary" />
                                <span className="truncate text-sm font-bold">Mock Menu</span>
                                <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${phase.cls}`}>
                                    {phase.text}
                                </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                                {/* Quick 4-corner dock buttons for single-pointer repositioning */}
                                <div className="flex items-center gap-0.5 rounded-md bg-black/25 p-0.5" title="ย้ายไปมุมหน้าจอ">
                                    {(
                                        [
                                            { id: "tl", label: "↖" },
                                            { id: "tr", label: "↗" },
                                            { id: "bl", label: "↙" },
                                            { id: "br", label: "↘" },
                                        ] as const
                                    ).map((c) => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => dockToCorner(c.id)}
                                            className={`cursor-pointer rounded px-1 text-[10px] hover:bg-white/15 hover:text-white ${
                                                dockedCorner === c.id
                                                    ? "bg-white/20 text-white"
                                                    : "text-slate-300"
                                            }`}
                                            aria-label={`ย้ายแผงไปมุม ${c.label}`}
                                        >
                                            {c.label}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowKeyHelp((v) => !v)}
                                    className="cursor-pointer rounded-md px-1.5 py-1 text-[10px] font-bold text-slate-300 hover:bg-white/10 hover:text-white"
                                    aria-label="แสดงวิธีใช้คีย์บอร์ด"
                                    title="คีย์ลัด"
                                >
                                    ?
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="cursor-pointer rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white"
                                    aria-label="ย่อแผงควบคุม Mock"
                                    title={`ย่อ (${shortcutLabel})`}
                                >
                                    <X className="size-4" />
                                </button>
                            </div>
                        </div>

                        {showKeyHelp && (
                            <div className="border-b border-white/10 bg-black/30 px-3 py-2 text-[11px] text-slate-300">
                                <div>
                                    •{" "}
                                    {isMac ? (
                                        <>
                                            <b>⌥ Option + M</b> หรือ <b>⌃ Control + ⇧ Shift + M</b>
                                        </>
                                    ) : (
                                        <>
                                            <b>Alt + M</b> หรือ <b>Ctrl + Shift + M</b>
                                        </>
                                    )}
                                    : เปิด / ย่อ Mock Menu
                                </div>
                                <div>• ปุ่ม <b>↖ ↗ ↙ ↘</b>: ย้ายไปมุมหน้าจอ</div>
                            </div>
                        )}

                        {/* Tabs */}
                        <div className="grid grid-cols-4 border-b border-white/10 bg-twilight-indigo-900/50 text-xs font-semibold">
                            {(
                                [
                                    { key: "status", label: "สถานะ", icon: CheckCircle2 },
                                    { key: "docs", label: "เอกสาร", icon: FileCheck2 },
                                    { key: "time", label: "เวลา", icon: Clock },
                                    { key: "other", label: "อื่นๆ", icon: Sliders },
                                ] as const
                            ).map(({ key, label, icon: Icon }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setActiveTab(key)}
                                    className={`flex cursor-pointer items-center justify-center gap-1 py-2 transition ${
                                        activeTab === key
                                            ? "border-b-2 border-theme-secondary bg-white/10 text-white"
                                            : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                                    }`}
                                >
                                    <Icon className="size-3.5" />
                                    <span>{label}</span>
                                </button>
                            ))}
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
                            {activeTab === "status" && (
                                <>
                                    <section className="space-y-1.5">
                                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            Quick Start
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                mock.startFromScratch();
                                                setIsOpen(false);
                                                if (pathname.startsWith("/application")) {
                                                    window.location.assign("/");
                                                    return;
                                                }
                                                if (pathname !== "/") {
                                                    router.push("/");
                                                }
                                                toast.success("เริ่มจาก 0 แล้ว — ล้างข้อมูล Mock และ Draft ทั้งหมด");
                                            }}
                                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-950/40 transition hover:from-emerald-500 hover:to-teal-500"
                                        >
                                            <Rocket className="size-4 shrink-0" />
                                            <span>เริ่มจาก 0 (Quick Start)</span>
                                        </button>
                                        <p className="text-[10px] leading-relaxed text-slate-400">
                                            เริ่มใหม่ตั้งแต่หน้าแรก ล้างข้อมูลใบสมัคร คำตอบ ไฟล์ และ Draft ทั้งหมด
                                        </p>
                                    </section>

                                    <section className="space-y-2 border-t border-white/10 pt-3">
                                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            Scenario Presets
                                        </h3>
                                        <div className="grid grid-cols-3 gap-1.5">
                                            {SCENARIO_PRESETS.map((preset) => (
                                                <button
                                                    key={preset.id}
                                                    type="button"
                                                    onClick={() => {
                                                        mock.applyScenario(preset.id);
                                                        toast.success(`Scenario: ${preset.label}`);
                                                    }}
                                                    className={`cursor-pointer rounded-lg px-2 py-1.5 text-[11px] font-semibold text-white transition ${preset.color}`}
                                                >
                                                    {preset.label}
                                                </button>
                                            ))}
                                        </div>
                                    </section>

                                    <section className="space-y-2 border-t border-white/10 pt-3">
                                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            สถานะหลัก
                                        </h3>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <ToggleButton
                                                label="เข้าสู่ระบบ"
                                                checked={state.isLoggedIn}
                                                onClick={() => mock.setLoggedIn(!state.isLoggedIn)}
                                            />
                                            <ToggleButton
                                                label="มีใบสมัคร"
                                                checked={state.hasApplication}
                                                onClick={() => mock.setHasApplication(!state.hasApplication)}
                                            />
                                            <ToggleButton
                                                label="ส่งใบสมัครแล้ว"
                                                checked={app.std_application_submit}
                                                onClick={() =>
                                                    mock.updateApplicationStatus({
                                                        std_application_submit: !app.std_application_submit,
                                                    })
                                                }
                                            />
                                            <ToggleButton
                                                label="ยืนยันสิทธิ์แล้ว"
                                                checked={app.std_application_confirm}
                                                onClick={() =>
                                                    mock.updateApplicationStatus({
                                                        std_application_confirm: !app.std_application_confirm,
                                                    })
                                                }
                                            />
                                        </div>
                                    </section>

                                    <section className="space-y-2 border-t border-white/10 pt-3">
                                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            ผลการคัดเลือก
                                        </h3>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            {(
                                                [
                                                    { value: "waiting_for_announcement", label: "รอประกาศผล" },
                                                    { value: "pass", label: "ผ่านการคัดเลือก" },
                                                    { value: "reserve", label: "ตัวสำรอง" },
                                                    { value: "fail", label: "ไม่ผ่านการคัดเลือก" },
                                                ] as { value: MockResultStatus; label: string }[]
                                            ).map((opt) => (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    onClick={() =>
                                                        mock.updateApplicationStatus({
                                                            std_application_result: opt.value,
                                                            std_application_pass: opt.value === "pass",
                                                        })
                                                    }
                                                    className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                                                        app.std_application_result === opt.value
                                                            ? "border-theme-secondary bg-theme-secondary/20 text-white"
                                                            : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                                                    }`}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>

                                        {!isAfterResultTime && (
                                            <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                                                <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-400" />
                                                <div className="flex-1 space-y-1">
                                                    <div>เวลายังไม่ถึงกำหนดประกาศผล หน้าผลจะแสดงนาฬิกานับถอยหลัง</div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            mock.updateApplicationStatus({
                                                                std_application_submit: true,
                                                            });
                                                            handleTimePreset(
                                                                "ประกาศผลแล้ว",
                                                                showResultMs + 60 * 60 * 1000
                                                            );
                                                        }}
                                                        className="cursor-pointer rounded bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-black hover:bg-amber-400"
                                                    >
                                                        ข้ามไปเวลาประกาศผลทันที
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </section>
                                </>
                            )}

                            {activeTab === "docs" && (
                                <>
                                    <section className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                                สถานะภารกิจ (Missions)
                                            </h3>
                                            <div className="flex gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => mock.setAllMissionsDone(true)}
                                                    className="cursor-pointer rounded bg-emerald-700/80 px-2 py-0.5 text-[10px] font-semibold hover:bg-emerald-600"
                                                >
                                                    ครบทั้งหมด
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => mock.setAllMissionsDone(false)}
                                                    className="cursor-pointer rounded bg-slate-700 px-2 py-0.5 text-[10px] font-semibold hover:bg-slate-600"
                                                >
                                                    ล้างทั้งหมด
                                                </button>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <ToggleButton
                                                label="ข้อมูลส่วนตัว"
                                                checked={stdStatus.std_status_info_done}
                                                onClick={() =>
                                                    mock.updateStudentStatus({
                                                        std_status_info_done: !stdStatus.std_status_info_done,
                                                    })
                                                }
                                            />
                                            <ToggleButton
                                                label="คำถามทั่วไป"
                                                checked={stdStatus.std_status_regis_question_done}
                                                onClick={() =>
                                                    mock.updateStudentStatus({
                                                        std_status_regis_question_done:
                                                            !stdStatus.std_status_regis_question_done,
                                                    })
                                                }
                                            />
                                            <ToggleButton
                                                label="คำถามวิชาการ"
                                                checked={stdStatus.std_status_acdemic_question_done}
                                                onClick={() =>
                                                    mock.updateStudentStatus({
                                                        std_status_acdemic_question_done:
                                                            !stdStatus.std_status_acdemic_question_done,
                                                    })
                                                }
                                            />
                                            <ToggleButton
                                                label="คำถามวัดแวว"
                                                checked={stdStatus.std_status_academic_chaos_question_done}
                                                onClick={() =>
                                                    mock.updateStudentStatus({
                                                        std_status_academic_chaos_question_done:
                                                            !stdStatus.std_status_academic_chaos_question_done,
                                                    })
                                                }
                                            />
                                            <ToggleButton
                                                label="อัปโหลดเอกสาร"
                                                checked={stdStatus.std_status_file_done}
                                                onClick={() =>
                                                    mock.updateStudentStatus({
                                                        std_status_file_done: !stdStatus.std_status_file_done,
                                                    })
                                                }
                                            />
                                            <ToggleButton
                                                label="ชำระเงินค่ามัดจำ"
                                                checked={stdStatus.std_status_payment_done}
                                                onClick={() =>
                                                    mock.updateStudentStatus({
                                                        std_status_payment_done: !stdStatus.std_status_payment_done,
                                                    })
                                                }
                                            />
                                        </div>
                                    </section>

                                    <section className="space-y-2 border-t border-white/10 pt-3">
                                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            ไฟล์เอกสารรายชิ้น
                                        </h3>
                                        <div className="space-y-1.5">
                                            {DOC_ITEMS.map((doc) => {
                                                const current = state.files[doc.type];
                                                const isPdf = current?.file_originalname
                                                    .toLowerCase()
                                                    .endsWith(".pdf");
                                                const mode = !current ? "none" : isPdf ? "pdf" : "img";
                                                return (
                                                    <div
                                                        key={doc.type}
                                                        className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5"
                                                    >
                                                        <div className="flex items-center gap-1.5 min-w-0">
                                                            <FileText className="size-3.5 shrink-0 text-slate-400" />
                                                            <span className="truncate text-[11px] font-medium">
                                                                {doc.label}
                                                            </span>
                                                        </div>
                                                        <div className="flex shrink-0 gap-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => mock.setMockFile(doc.type, null)}
                                                                className={`cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                                                    mode === "none"
                                                                        ? "bg-red-600 text-white"
                                                                        : "bg-white/10 text-slate-300 hover:bg-white/20"
                                                                }`}
                                                            >
                                                                ยังไม่ส่ง
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    mock.setMockFile(doc.type, {
                                                                        file_url: doc.defaultImg,
                                                                        file_originalname: `${doc.type}.png`,
                                                                    })
                                                                }
                                                                className={`cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                                                    mode === "img"
                                                                        ? "bg-emerald-600 text-white"
                                                                        : "bg-white/10 text-slate-300 hover:bg-white/20"
                                                                }`}
                                                            >
                                                                รูป
                                                            </button>
                                                            {doc.allowPdf && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        mock.setMockFile(doc.type, {
                                                                            file_url: MOCK_PDF_DATA_URL,
                                                                            file_originalname: `${doc.type}.pdf`,
                                                                        })
                                                                    }
                                                                    className={`cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                                                        mode === "pdf"
                                                                            ? "bg-sky-600 text-white"
                                                                            : "bg-white/10 text-slate-300 hover:bg-white/20"
                                                                    }`}
                                                                >
                                                                    PDF
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>
                                </>
                            )}

                            {activeTab === "time" && (
                                <>
                                    <section className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                                                <CalendarClock className="size-3.5" />
                                                เวลาของระบบ
                                            </span>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                    !mock.isCustomTime
                                                        ? "bg-emerald-600/80 text-white"
                                                        : state.isTimePaused
                                                          ? "bg-rose-600 text-white"
                                                          : "bg-amber-500 text-black"
                                                }`}
                                            >
                                                {!mock.isCustomTime
                                                    ? "เวลาจริง"
                                                    : state.isTimePaused
                                                      ? "หยุดเวลา"
                                                      : "เวลาจำลอง"}
                                            </span>
                                        </div>
                                        <div className="font-mono text-sm font-bold text-white">
                                            {formatThaiClock(displayNow)}
                                        </div>
                                        <div className="flex gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => mock.toggleTimePause()}
                                                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-white/10 py-1.5 text-[11px] font-semibold hover:bg-white/20"
                                            >
                                                {state.isTimePaused ? (
                                                    <>
                                                        <Play className="size-3" /> เดินเวลา
                                                    </>
                                                ) : (
                                                    <>
                                                        <Pause className="size-3" /> หยุดเวลา
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    mock.resetTime();
                                                    toast.info("กลับไปใช้เวลาจริงแล้ว");
                                                }}
                                                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-slate-700 py-1.5 text-[11px] font-semibold hover:bg-slate-600"
                                            >
                                                <RotateCcw className="size-3" /> กลับเวลาจริง
                                            </button>
                                        </div>
                                    </section>

                                    <section className="space-y-2">
                                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            ช่วงเวลาสำคัญ (Timeline Presets)
                                        </h3>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            {timePresets.map((p) => (
                                                <button
                                                    key={p.label}
                                                    type="button"
                                                    onClick={() => handleTimePreset(p.label, p.ms)}
                                                    className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-[11px] font-medium text-slate-200 hover:border-theme-secondary hover:bg-theme-secondary/20"
                                                >
                                                    {p.label}
                                                </button>
                                            ))}
                                        </div>
                                    </section>

                                    <section className="space-y-2 border-t border-white/10 pt-3">
                                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            ขยับเวลา
                                        </h3>
                                        <div className="grid grid-cols-6 gap-1">
                                            {[
                                                { label: "-1d", ms: -86400000 },
                                                { label: "-1h", ms: -3600000 },
                                                { label: "-1m", ms: -60000 },
                                                { label: "+1m", ms: 60000 },
                                                { label: "+1h", ms: 3600000 },
                                                { label: "+1d", ms: 86400000 },
                                            ].map((s) => (
                                                <button
                                                    key={s.label}
                                                    type="button"
                                                    onClick={() => mock.shiftTime(s.ms)}
                                                    className="cursor-pointer rounded bg-white/10 py-1.5 font-mono text-[11px] font-bold hover:bg-white/20"
                                                >
                                                    {s.label}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="space-y-1">
                                            <label
                                                htmlFor="mock-custom-datetime"
                                                className="text-[11px] text-slate-400"
                                            >
                                                กำหนดวันและเวลาเอง
                                            </label>
                                            <input
                                                id="mock-custom-datetime"
                                                type="datetime-local"
                                                value={toDatetimeLocalValue(displayNow)}
                                                onChange={(e) => {
                                                    if (!e.target.value) return;
                                                    const parsed = new Date(e.target.value);
                                                    if (!Number.isNaN(parsed.getTime())) {
                                                        mock.setCustomTime(parsed);
                                                    }
                                                }}
                                                className="w-full rounded-lg border border-white/20 bg-twilight-indigo-900 px-2.5 py-1.5 text-xs text-white focus:border-theme-secondary focus:outline-none"
                                            />
                                        </div>
                                    </section>
                                </>
                            )}

                            {activeTab === "other" && (
                                <>
                                    <section className="space-y-2">
                                        <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            <Compass className="size-3.5" />
                                            ทางลัดไปหน้าต่างๆ
                                        </h3>
                                        <div className="flex flex-wrap gap-1.5">
                                            {QUICK_ROUTES.map((r) => (
                                                <button
                                                    key={r.path}
                                                    type="button"
                                                    onClick={() => router.push(r.path)}
                                                    className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition ${
                                                        pathname === r.path
                                                            ? "bg-theme-secondary text-white"
                                                            : "bg-white/10 text-slate-200 hover:bg-white/20"
                                                    }`}
                                                >
                                                    {r.label}
                                                </button>
                                            ))}
                                        </div>
                                    </section>

                                    <section className="space-y-2 border-t border-white/10 pt-3">
                                        <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            <User className="size-3.5" />
                                            แก้ไขข้อมูลโปรไฟล์แบบเร็ว
                                        </h3>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <MiniInput
                                                label="ชื่อ"
                                                value={app.std_info.std_info_first_name}
                                                onChange={(v) =>
                                                    mock.updateStudentInfo({ std_info_first_name: v })
                                                }
                                            />
                                            <MiniInput
                                                label="นามสกุล"
                                                value={app.std_info.std_info_last_name}
                                                onChange={(v) =>
                                                    mock.updateStudentInfo({ std_info_last_name: v })
                                                }
                                            />
                                            <MiniInput
                                                label="ชื่อเล่น"
                                                value={app.std_info.std_info_nick_name}
                                                onChange={(v) =>
                                                    mock.updateStudentInfo({ std_info_nick_name: v })
                                                }
                                            />
                                            <MiniInput
                                                label="เบอร์โทร"
                                                value={app.std_info.std_info_phone_number}
                                                onChange={(v) =>
                                                    mock.updateStudentInfo({ std_info_phone_number: v })
                                                }
                                            />
                                            <MiniInput
                                                label="โรงเรียน"
                                                value={app.std_info.std_info_education_institute}
                                                onChange={(v) =>
                                                    mock.updateStudentInfo({ std_info_education_institute: v })
                                                }
                                            />
                                            <MiniInput
                                                label="อีเมล"
                                                value={state.user.email}
                                                onChange={(v) => mock.updateUser({ email: v })}
                                            />
                                        </div>
                                    </section>

                                    <section className="space-y-2 border-t border-white/10 pt-3">
                                        <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            <Wrench className="size-3.5" />
                                            Dev Controls
                                        </h3>
                                        <div className="space-y-1.5">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] text-slate-300">
                                                    จำลองดีเลย์โหลด ({state.loadingDelayMs}ms)
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-4 gap-1">
                                                {DELAY_PRESETS.map((ms) => (
                                                    <button
                                                        key={ms}
                                                        type="button"
                                                        onClick={() => mock.setLoadingDelayMs(ms)}
                                                        className={`cursor-pointer rounded py-1 text-[11px] font-semibold ${
                                                            state.loadingDelayMs === ms
                                                                ? "bg-theme-secondary text-white"
                                                                : "bg-white/10 text-slate-300 hover:bg-white/20"
                                                        }`}
                                                    >
                                                        {ms}ms
                                                    </button>
                                                ))}
                                            </div>
                                            <div className="grid grid-cols-2 gap-1.5 pt-1">
                                                <ToggleButton
                                                    label="Simulate Error"
                                                    checked={state.simulateError}
                                                    danger
                                                    onClick={() => mock.setSimulateError(!state.simulateError)}
                                                />
                                                <ToggleButton
                                                    label="Bypass Time Gate"
                                                    checked={state.bypassRegisterTime}
                                                    onClick={() =>
                                                        mock.setBypassRegisterTime(!state.bypassRegisterTime)
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </section>

                                    <section className="grid grid-cols-2 gap-1.5 border-t border-white/10 pt-3">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                mock.clearLocalDrafts();
                                                toast.success("ล้าง Draft ฟอร์มในเครื่องแล้ว");
                                            }}
                                            className="flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-slate-700 py-2 text-[11px] font-semibold hover:bg-slate-600"
                                        >
                                            <Trash2 className="size-3.5" /> ล้าง Draft ฟอร์ม
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                mock.resetMockState();
                                                toast.success("รีเซ็ตข้อมูล Mock ทั้งหมดแล้ว");
                                            }}
                                            className="flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-rose-700/80 py-2 text-[11px] font-semibold hover:bg-rose-600"
                                        >
                                            <RotateCcw className="size-3.5" /> รีเซ็ต Mock ทั้งหมด
                                        </button>
                                    </section>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

function ToggleButton({
    label,
    checked,
    onClick,
    danger = false,
}: {
    label: string;
    checked: boolean;
    onClick: () => void;
    danger?: boolean;
}) {
    const activeCls = danger
        ? "border-red-500 bg-red-500/25 text-red-100"
        : "border-emerald-500 bg-emerald-500/20 text-emerald-100";
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={checked}
            className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                checked ? activeCls : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
            }`}
        >
            <span className="truncate">{label}</span>
            <span
                className={`size-2 shrink-0 rounded-full ${
                    checked ? (danger ? "bg-red-400" : "bg-emerald-400") : "bg-slate-500"
                }`}
            />
        </button>
    );
}

function MiniInput({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (val: string) => void;
}) {
    return (
        <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">{label}</span>
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="rounded-md border border-white/15 bg-twilight-indigo-900 px-2 py-1 text-[11px] text-white focus:border-theme-secondary focus:outline-none"
            />
        </label>
    );
}
