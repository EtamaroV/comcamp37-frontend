"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
    isMockMode,
    MOCK_TIME_END_REGIS,
    MOCK_TIME_SHOW_PRERESULT,
    MOCK_TIME_SHOW_RESULT,
    MOCK_TIME_START_REGIS,
} from "@/lib/mock-config";
import {
    createDefaultMockApplication,
    createDefaultMockFiles,
    createEmptyMockApplication,
    createEmptyMockFiles,
    defaultMockUser,
    MOCK_DOC_FILE_TYPES,
    MockApplicationData,
    MockFileRecord,
    MockFileType,
    MockResultStatus,
    MockStudentStatus,
    MockUser,
} from "@/mock/MockData";

const STORAGE_KEY = "comcamp37_mock_state_v1";

export type MockScenario =
    | "logged_out"
    | "no_app"
    | "incomplete"
    | "ready"
    | "submitted"
    | "expired"
    | "preresult"
    | "countdown_10s"
    | "result_pass"
    | "result_reserve"
    | "result_fail"
    | "confirmed";

export interface MockState {
    isLoggedIn: boolean;
    user: MockUser;
    hasApplication: boolean;
    application: MockApplicationData;
    files: Record<MockFileType, MockFileRecord | null>;
    timeMode: "real" | "custom";
    customTimeBaseMs: number;
    customTimeSetAtMs: number;
    isTimePaused: boolean;
    loadingDelayMs: number;
    simulateError: boolean;
    bypassRegisterTime: boolean;
}

export interface MockApplicationStatusPatch {
    std_application_submit?: boolean;
    std_application_confirm?: boolean;
    std_application_abort_reason?: string | null;
    std_application_pass?: boolean;
    std_application_result?: MockResultStatus;
    stf_application_allow_confirm?: boolean;
}

export type MockStudentStatusPatch = Partial<
    Pick<
        MockStudentStatus,
        | "std_status_info_done"
        | "std_status_file_done"
        | "std_status_regis_question_done"
        | "std_status_acdemic_question_done"
        | "std_status_academic_chaos_question_done"
        | "std_status_payment_done"
    >
>;

export interface MockContextType {
    state: MockState;
    isHydrated: boolean;
    clockVersion: number;
    isCustomTime: boolean;
    getCurrentTime: () => Date;
    waitMockDelay: () => Promise<void>;
    setLoggedIn: (loggedIn: boolean) => void;
    updateUser: (patch: Partial<MockUser>) => void;
    setHasApplication: (hasApp: boolean) => void;
    createMockApplication: () => void;
    updateApplicationStatus: (patch: MockApplicationStatusPatch) => void;
    updateStudentStatus: (patch: MockStudentStatusPatch) => void;
    setAllMissionsDone: (done: boolean) => void;
    updateStudentInfo: (patch: Partial<MockApplicationData["std_info"]>) => void;
    updateRegisAnswers: (answers: { section: string; value: string }[]) => void;
    updateAcademicAnswers: (answers: { section: string; value: string }[]) => void;
    updateAptitudeAnswers: (answers: { section: string; value: string }[]) => void;
    setMockFile: (type: MockFileType, file: MockFileRecord | null, syncStatus?: boolean) => void;
    setCustomTime: (date: Date) => void;
    shiftTime: (deltaMs: number) => void;
    toggleTimePause: () => void;
    resetTime: () => void;
    applyScenario: (scenario: MockScenario) => void;
    setLoadingDelayMs: (ms: number) => void;
    setSimulateError: (enabled: boolean) => void;
    setBypassRegisterTime: (enabled: boolean) => void;
    clearLocalDrafts: () => void;
    startFromScratch: () => void;
    resetMockState: () => void;
}

const DRAFT_KEYS = [
    "comcamp37_reg_input",
    "comcamp37_question_regis_draft",
    "comcamp37_question_academic_draft",
    "comcamp37_question_aptitude_draft",
];

function createDefaultMockState(): MockState {
    const startMs = new Date(MOCK_TIME_START_REGIS).getTime();
    return {
        isLoggedIn: true,
        user: { ...defaultMockUser },
        hasApplication: true,
        application: createDefaultMockApplication(),
        files: createDefaultMockFiles(),
        timeMode: "real",
        customTimeBaseMs: startMs + 2 * 24 * 60 * 60 * 1000,
        customTimeSetAtMs: Date.now(),
        isTimePaused: false,
        loadingDelayMs: 0,
        simulateError: false,
        bypassRegisterTime: process.env.NEXT_PUBLIC_BYPASS_REGISTER_TIME === "true",
    };
}

function getSafePersistedFiles(
    files: Record<MockFileType, MockFileRecord | null>
): Record<MockFileType, MockFileRecord | null> {
    const next = { ...files };
    (Object.keys(next) as MockFileType[]).forEach((key) => {
        const rec = next[key];
        if (rec && rec.file_url.startsWith("blob:")) {
            // Blob URLs don't survive page reloads; replace with a local fallback asset.
            next[key] = {
                ...rec,
                file_url: key === "file_face" ? "/gooseNick.png" : "/Comcamp-Logo.png",
            };
        }
    });
    return next;
}

const MockContext = createContext<MockContextType | null>(null);

export const MockProvider = ({ children }: { children: React.ReactNode }) => {
    const [state, setState] = useState<MockState>(() => createDefaultMockState());
    const [isHydrated, setIsHydrated] = useState(false);
    const [clockVersion, setClockVersion] = useState(0);

    const stateRef = useRef(state);
    stateRef.current = state;

    // Hydrate from localStorage on client mount only (prevents SSR hydration mismatch)
    useEffect(() => {
        if (!isMockMode) {
            setIsHydrated(true);
            return;
        }
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as Partial<MockState>;
                const base = createDefaultMockState();
                setState({
                    ...base,
                    ...parsed,
                    user: { ...base.user, ...(parsed.user || {}) },
                    application: parsed.application
                        ? {
                              ...base.application,
                              ...parsed.application,
                              std_info: {
                                  ...base.application.std_info,
                                  ...(parsed.application.std_info || {}),
                              },
                              std_status: {
                                  ...base.application.std_status,
                                  ...(parsed.application.std_status || {}),
                              },
                          }
                        : base.application,
                    files: {
                        ...base.files,
                        ...(parsed.files || {}),
                    },
                });
                setClockVersion((v) => v + 1);
            }
        } catch (err) {
            console.warn("MockContext: failed to load persisted state", err);
        } finally {
            setIsHydrated(true);
        }
    }, []);

    // Persist changes to localStorage
    useEffect(() => {
        if (!isMockMode || !isHydrated) return;
        try {
            const toPersist: MockState = {
                ...state,
                files: getSafePersistedFiles(state.files),
            };
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
        } catch (err) {
            console.warn("MockContext: failed to persist state", err);
        }
    }, [state, isHydrated]);

    const getCurrentTime = useCallback((): Date => {
        const s = stateRef.current;
        if (s.timeMode === "real") {
            return new Date();
        }
        if (s.isTimePaused) {
            return new Date(s.customTimeBaseMs);
        }
        return new Date(s.customTimeBaseMs + (Date.now() - s.customTimeSetAtMs));
    }, []);

    const waitMockDelay = useCallback(async (): Promise<void> => {
        const { loadingDelayMs, simulateError } = stateRef.current;
        if (loadingDelayMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, loadingDelayMs));
        }
        if (simulateError) {
            const err = new Error("Mock simulated API error") as Error & {
                response?: { status: number; data: { message: string } };
            };
            err.response = {
                status: 500,
                data: { message: "จำลองข้อผิดพลาดจากเซิร์ฟเวอร์ (Mock Error)" },
            };
            throw err;
        }
    }, []);

    const setLoggedIn = useCallback((isLoggedIn: boolean) => {
        setState((prev) => ({ ...prev, isLoggedIn }));
    }, []);

    const updateUser = useCallback((patch: Partial<MockUser>) => {
        setState((prev) => ({ ...prev, user: { ...prev.user, ...patch } }));
    }, []);

    const setHasApplication = useCallback((hasApplication: boolean) => {
        setState((prev) => ({ ...prev, hasApplication }));
    }, []);

    const createMockApplication = useCallback(() => {
        const nowIso = getCurrentTime().toISOString();
        if (typeof window !== "undefined") {
            DRAFT_KEYS.forEach((key) => window.localStorage.removeItem(key));
        }
        setState((prev) => ({
            ...prev,
            hasApplication: true,
            application: createEmptyMockApplication(prev.user.id, nowIso),
            files: createEmptyMockFiles(),
        }));
    }, [getCurrentTime]);

    const updateApplicationStatus = useCallback((patch: MockApplicationStatusPatch) => {
        const nowIso = getCurrentTime().toISOString();
        setState((prev) => {
            const nextResult = patch.std_application_result ?? prev.application.std_application_result;
            const derivedPass =
                patch.std_application_pass !== undefined
                    ? patch.std_application_pass
                    : nextResult === "pass";
            return {
                ...prev,
                application: {
                    ...prev.application,
                    ...patch,
                    std_application_pass: derivedPass,
                    updated_at: nowIso,
                },
            };
        });
    }, [getCurrentTime]);

    const updateStudentStatus = useCallback((patch: MockStudentStatusPatch) => {
        const nowIso = getCurrentTime().toISOString();
        setState((prev) => ({
            ...prev,
            application: {
                ...prev.application,
                updated_at: nowIso,
                std_status: {
                    ...prev.application.std_status,
                    ...patch,
                    updated_at: nowIso,
                },
            },
        }));
    }, [getCurrentTime]);

    const setAllMissionsDone = useCallback((done: boolean) => {
        const nowIso = getCurrentTime().toISOString();
        setState((prev) => ({
            ...prev,
            application: {
                ...prev.application,
                updated_at: nowIso,
                std_status: {
                    ...prev.application.std_status,
                    std_status_info_done: done,
                    std_status_file_done: done,
                    std_status_regis_question_done: done,
                    std_status_acdemic_question_done: done,
                    std_status_academic_chaos_question_done: done,
                    updated_at: nowIso,
                },
            },
            files: done
                ? (() => {
                      const defaults = createDefaultMockFiles();
                      return {
                          file_face: prev.files.file_face ?? defaults.file_face,
                          file_national_id: prev.files.file_national_id ?? defaults.file_national_id,
                          file_pp_1: prev.files.file_pp_1 ?? defaults.file_pp_1,
                          file_pp_7: prev.files.file_pp_7 ?? defaults.file_pp_7,
                          file_parent_permission:
                              prev.files.file_parent_permission ?? defaults.file_parent_permission,
                          payment_evidence: prev.files.payment_evidence,
                      };
                  })()
                : {
                      file_face: null,
                      file_national_id: null,
                      file_pp_1: null,
                      file_pp_7: null,
                      file_parent_permission: null,
                      payment_evidence: prev.files.payment_evidence,
                  },
        }));
    }, [getCurrentTime]);

    const updateStudentInfo = useCallback((patch: Partial<MockApplicationData["std_info"]>) => {
        const nowIso = getCurrentTime().toISOString();
        setState((prev) => ({
            ...prev,
            application: {
                ...prev.application,
                updated_at: nowIso,
                std_info: {
                    ...prev.application.std_info,
                    ...patch,
                    std_application_id: prev.application.std_application_id,
                    updated_at: nowIso,
                },
            },
        }));
    }, [getCurrentTime]);

    const updateRegisAnswers = useCallback((answers: { section: string; value: string }[]) => {
        const nowIso = getCurrentTime().toISOString();
        setState((prev) => {
            const nextList = [...prev.application.std_regis_question];
            answers.forEach((ans, idx) => {
                const existingIdx = nextList.findIndex((i) => i.std_regis_answer_section === ans.section);
                if (existingIdx >= 0) {
                    nextList[existingIdx] = {
                        ...nextList[existingIdx],
                        std_regis_answer: ans.value,
                        updated_at: nowIso,
                    };
                } else {
                    nextList.push({
                        std_application_id: prev.application.std_application_id,
                        std_regis_answer_id: Date.now() + idx,
                        std_regis_answer_section: ans.section,
                        std_regis_answer: ans.value,
                        created_at: nowIso,
                        updated_at: nowIso,
                    });
                }
            });
            return {
                ...prev,
                application: {
                    ...prev.application,
                    updated_at: nowIso,
                    std_regis_question: nextList,
                    std_status: {
                        ...prev.application.std_status,
                        std_status_regis_question_done: true,
                        updated_at: nowIso,
                    },
                },
            };
        });
    }, [getCurrentTime]);

    const updateAcademicAnswers = useCallback((answers: { section: string; value: string }[]) => {
        const nowIso = getCurrentTime().toISOString();
        setState((prev) => {
            const nextList = [...prev.application.std_academic_question];
            answers.forEach((ans, idx) => {
                const existingIdx = nextList.findIndex((i) => i.std_academic_answer_section === ans.section);
                if (existingIdx >= 0) {
                    nextList[existingIdx] = {
                        ...nextList[existingIdx],
                        std_academic_answer: ans.value,
                        updated_at: nowIso,
                    };
                } else {
                    nextList.push({
                        std_application_id: prev.application.std_application_id,
                        std_academic_answer_id: Date.now() + idx,
                        std_academic_answer_section: ans.section,
                        std_academic_answer: ans.value,
                        created_at: nowIso,
                        updated_at: nowIso,
                    });
                }
            });
            return {
                ...prev,
                application: {
                    ...prev.application,
                    updated_at: nowIso,
                    std_academic_question: nextList,
                    std_status: {
                        ...prev.application.std_status,
                        std_status_acdemic_question_done: true,
                        updated_at: nowIso,
                    },
                },
            };
        });
    }, [getCurrentTime]);

    const updateAptitudeAnswers = useCallback((answers: { section: string; value: string }[]) => {
        const nowIso = getCurrentTime().toISOString();
        setState((prev) => {
            const nextList = [...prev.application.std_academic_chaos_question];
            answers.forEach((ans, idx) => {
                const existingIdx = nextList.findIndex(
                    (i) => i.std_academic_chaos_answer_section === ans.section
                );
                if (existingIdx >= 0) {
                    nextList[existingIdx] = {
                        ...nextList[existingIdx],
                        std_academic_chaos_answer: ans.value,
                        updated_at: nowIso,
                    };
                } else {
                    nextList.push({
                        std_application_id: prev.application.std_application_id,
                        std_academic_chaos_answer_id: Date.now() + idx,
                        std_academic_chaos_answer_section: ans.section,
                        std_academic_chaos_answer: ans.value,
                        created_at: nowIso,
                        updated_at: nowIso,
                    });
                }
            });
            return {
                ...prev,
                application: {
                    ...prev.application,
                    updated_at: nowIso,
                    std_academic_chaos_question: nextList,
                    std_status: {
                        ...prev.application.std_status,
                        std_status_academic_chaos_question_done: true,
                        updated_at: nowIso,
                    },
                },
            };
        });
    }, [getCurrentTime]);

    const setMockFile = useCallback(
        (type: MockFileType, file: MockFileRecord | null, syncStatus = true) => {
            const nowIso = getCurrentTime().toISOString();
            setState((prev) => {
                const nextFiles = { ...prev.files, [type]: file };
                const nextStatus = { ...prev.application.std_status };
                if (syncStatus) {
                    if (type === "payment_evidence") {
                        nextStatus.std_status_payment_done = file !== null;
                    } else {
                        nextStatus.std_status_file_done = MOCK_DOC_FILE_TYPES.every(
                            (docKey) => nextFiles[docKey] !== null
                        );
                    }
                    nextStatus.updated_at = nowIso;
                }
                return {
                    ...prev,
                    files: nextFiles,
                    application: {
                        ...prev.application,
                        updated_at: nowIso,
                        std_status: nextStatus,
                    },
                };
            });
        },
        [getCurrentTime]
    );

    const setCustomTime = useCallback((date: Date) => {
        const ms = date.getTime();
        if (Number.isNaN(ms)) return;
        setState((prev) => ({
            ...prev,
            timeMode: "custom",
            customTimeBaseMs: ms,
            customTimeSetAtMs: Date.now(),
        }));
        setClockVersion((v) => v + 1);
    }, []);

    const shiftTime = useCallback((deltaMs: number) => {
        setState((prev) => {
            const currentMs =
                prev.timeMode === "real"
                    ? Date.now()
                    : prev.isTimePaused
                      ? prev.customTimeBaseMs
                      : prev.customTimeBaseMs + (Date.now() - prev.customTimeSetAtMs);
            return {
                ...prev,
                timeMode: "custom",
                customTimeBaseMs: currentMs + deltaMs,
                customTimeSetAtMs: Date.now(),
            };
        });
        setClockVersion((v) => v + 1);
    }, []);

    const toggleTimePause = useCallback(() => {
        setState((prev) => {
            const currentMs =
                prev.timeMode === "real"
                    ? Date.now()
                    : prev.isTimePaused
                      ? prev.customTimeBaseMs
                      : prev.customTimeBaseMs + (Date.now() - prev.customTimeSetAtMs);
            return {
                ...prev,
                timeMode: "custom",
                customTimeBaseMs: currentMs,
                customTimeSetAtMs: Date.now(),
                isTimePaused: !prev.isTimePaused,
            };
        });
        setClockVersion((v) => v + 1);
    }, []);

    const resetTime = useCallback(() => {
        setState((prev) => ({
            ...prev,
            timeMode: "real",
            isTimePaused: false,
            customTimeSetAtMs: Date.now(),
        }));
        setClockVersion((v) => v + 1);
    }, []);

    const applyScenario = useCallback((scenario: MockScenario) => {
        const startMs = new Date(MOCK_TIME_START_REGIS).getTime();
        const endMs = new Date(MOCK_TIME_END_REGIS).getTime();
        const preResultMs = new Date(MOCK_TIME_SHOW_PRERESULT).getTime();
        const resultMs = new Date(MOCK_TIME_SHOW_RESULT).getTime();

        const setTimeFields = (targetMs: number, paused = false) => ({
            timeMode: "custom" as const,
            customTimeBaseMs: targetMs,
            customTimeSetAtMs: Date.now(),
            isTimePaused: paused,
        });

        setState((prev) => {
            const nowIso = getCurrentTime().toISOString();
            const baseApp: MockApplicationData = {
                ...prev.application,
                updated_at: nowIso,
                std_info: { ...prev.application.std_info },
                std_status: { ...prev.application.std_status, updated_at: nowIso },
                std_regis_question: [...prev.application.std_regis_question],
                std_academic_question: [...prev.application.std_academic_question],
                std_academic_chaos_question: [...prev.application.std_academic_chaos_question],
                std_file: [...prev.application.std_file],
            };
            const allMissionsDoneStatus = {
                ...baseApp.std_status,
                std_status_info_done: true,
                std_status_file_done: true,
                std_status_regis_question_done: true,
                std_status_acdemic_question_done: true,
                std_status_academic_chaos_question_done: true,
            };

            switch (scenario) {
                case "logged_out":
                    return {
                        ...prev,
                        isLoggedIn: false,
                        ...setTimeFields(startMs + 2 * 24 * 60 * 60 * 1000),
                    };
                case "no_app":
                    if (typeof window !== "undefined") {
                        DRAFT_KEYS.forEach((key) => window.localStorage.removeItem(key));
                    }
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: false,
                        application: createEmptyMockApplication(
                            prev.user.id,
                            new Date(startMs + 2 * 24 * 60 * 60 * 1000).toISOString()
                        ),
                        files: createEmptyMockFiles(),
                        ...setTimeFields(startMs + 2 * 24 * 60 * 60 * 1000),
                    };
                case "incomplete":
                    baseApp.std_application_submit = false;
                    baseApp.std_application_confirm = false;
                    baseApp.std_application_pass = false;
                    baseApp.std_application_result = "waiting_for_announcement";
                    baseApp.std_status = {
                        ...baseApp.std_status,
                        std_status_info_done: true,
                        std_status_file_done: false,
                        std_status_regis_question_done: true,
                        std_status_acdemic_question_done: false,
                        std_status_academic_chaos_question_done: false,
                        std_status_payment_done: false,
                    };
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(startMs + 2 * 24 * 60 * 60 * 1000),
                    };
                case "ready":
                    baseApp.std_application_submit = false;
                    baseApp.std_application_confirm = false;
                    baseApp.std_application_pass = false;
                    baseApp.std_application_result = "waiting_for_announcement";
                    baseApp.std_status = {
                        ...allMissionsDoneStatus,
                        std_status_payment_done: false,
                    };
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(startMs + 2 * 24 * 60 * 60 * 1000),
                    };
                case "submitted":
                    baseApp.std_application_submit = true;
                    baseApp.std_application_confirm = false;
                    baseApp.std_application_pass = false;
                    baseApp.std_application_result = "waiting_for_announcement";
                    baseApp.std_status = allMissionsDoneStatus;
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(endMs + 2 * 60 * 60 * 1000),
                    };
                case "expired":
                    baseApp.std_application_submit = false;
                    baseApp.std_application_confirm = false;
                    baseApp.std_application_pass = false;
                    baseApp.std_application_result = "waiting_for_announcement";
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(endMs + 2 * 60 * 60 * 1000),
                    };
                case "preresult":
                    baseApp.std_application_submit = true;
                    baseApp.std_application_confirm = false;
                    baseApp.std_application_pass = true;
                    baseApp.std_application_result = "pass";
                    baseApp.std_status = allMissionsDoneStatus;
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(preResultMs + 60 * 60 * 1000),
                    };
                case "countdown_10s":
                    baseApp.std_application_submit = true;
                    baseApp.std_application_confirm = false;
                    baseApp.std_application_pass = true;
                    baseApp.std_application_result = "pass";
                    baseApp.std_status = allMissionsDoneStatus;
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(resultMs - 10 * 1000, false),
                    };
                case "result_pass":
                    baseApp.std_application_submit = true;
                    baseApp.std_application_confirm = false;
                    baseApp.std_application_pass = true;
                    baseApp.std_application_result = "pass";
                    baseApp.stf_application_allow_confirm = true;
                    baseApp.std_status = allMissionsDoneStatus;
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(resultMs + 60 * 60 * 1000),
                    };
                case "result_reserve":
                    baseApp.std_application_submit = true;
                    baseApp.std_application_confirm = false;
                    baseApp.std_application_pass = false;
                    baseApp.std_application_result = "reserve";
                    baseApp.std_status = allMissionsDoneStatus;
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(resultMs + 60 * 60 * 1000),
                    };
                case "result_fail":
                    baseApp.std_application_submit = true;
                    baseApp.std_application_confirm = false;
                    baseApp.std_application_pass = false;
                    baseApp.std_application_result = "fail";
                    baseApp.std_status = allMissionsDoneStatus;
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(resultMs + 60 * 60 * 1000),
                    };
                case "confirmed":
                    baseApp.std_application_submit = true;
                    baseApp.std_application_confirm = true;
                    baseApp.std_application_pass = true;
                    baseApp.std_application_result = "pass";
                    baseApp.stf_application_allow_confirm = true;
                    baseApp.std_status = {
                        ...allMissionsDoneStatus,
                        std_status_payment_done: true,
                    };
                    return {
                        ...prev,
                        isLoggedIn: true,
                        hasApplication: true,
                        application: baseApp,
                        files: prev.files,
                        ...setTimeFields(resultMs + 2 * 60 * 60 * 1000),
                    };
                default:
                    return prev;
            }
        });
        setClockVersion((v) => v + 1);
    }, [getCurrentTime]);

    const setLoadingDelayMs = useCallback((loadingDelayMs: number) => {
        setState((prev) => ({ ...prev, loadingDelayMs: Math.max(0, loadingDelayMs) }));
    }, []);

    const setSimulateError = useCallback((simulateError: boolean) => {
        setState((prev) => ({ ...prev, simulateError }));
    }, []);

    const setBypassRegisterTime = useCallback((bypassRegisterTime: boolean) => {
        setState((prev) => ({ ...prev, bypassRegisterTime }));
    }, []);

    const clearLocalDrafts = useCallback(() => {
        if (typeof window === "undefined") return;
        DRAFT_KEYS.forEach((key) => window.localStorage.removeItem(key));
    }, []);

    const startFromScratch = useCallback(() => {
        const startMs = new Date(MOCK_TIME_START_REGIS).getTime();
        const targetTimeMs = startMs + 2 * 24 * 60 * 60 * 1000;
        const freshState: MockState = {
            isLoggedIn: false,
            user: { ...defaultMockUser },
            hasApplication: false,
            application: createEmptyMockApplication(
                defaultMockUser.id,
                new Date(targetTimeMs).toISOString()
            ),
            files: createEmptyMockFiles(),
            timeMode: "custom",
            customTimeBaseMs: targetTimeMs,
            customTimeSetAtMs: Date.now(),
            isTimePaused: false,
            loadingDelayMs: 0,
            simulateError: false,
            bypassRegisterTime: false,
        };
        if (typeof window !== "undefined") {
            DRAFT_KEYS.forEach((key) => window.localStorage.removeItem(key));
            try {
                window.localStorage.setItem(STORAGE_KEY, JSON.stringify(freshState));
            } catch (err) {
                console.warn("MockContext: failed to persist fresh state", err);
            }
        }
        setState(freshState);
        setClockVersion((v) => v + 1);
    }, []);

    const resetMockState = useCallback(() => {
        if (typeof window !== "undefined") {
            window.localStorage.removeItem(STORAGE_KEY);
        }
        setState(createDefaultMockState());
        setClockVersion((v) => v + 1);
    }, []);

    const value = useMemo<MockContextType>(
        () => ({
            state,
            isHydrated,
            clockVersion,
            isCustomTime: state.timeMode === "custom",
            getCurrentTime,
            waitMockDelay,
            setLoggedIn,
            updateUser,
            setHasApplication,
            createMockApplication,
            updateApplicationStatus,
            updateStudentStatus,
            setAllMissionsDone,
            updateStudentInfo,
            updateRegisAnswers,
            updateAcademicAnswers,
            updateAptitudeAnswers,
            setMockFile,
            setCustomTime,
            shiftTime,
            toggleTimePause,
            resetTime,
            applyScenario,
            setLoadingDelayMs,
            setSimulateError,
            setBypassRegisterTime,
            clearLocalDrafts,
            startFromScratch,
            resetMockState,
        }),
        [
            state,
            isHydrated,
            clockVersion,
            getCurrentTime,
            waitMockDelay,
            setLoggedIn,
            updateUser,
            setHasApplication,
            createMockApplication,
            updateApplicationStatus,
            updateStudentStatus,
            setAllMissionsDone,
            updateStudentInfo,
            updateRegisAnswers,
            updateAcademicAnswers,
            updateAptitudeAnswers,
            setMockFile,
            setCustomTime,
            shiftTime,
            toggleTimePause,
            resetTime,
            applyScenario,
            setLoadingDelayMs,
            setSimulateError,
            setBypassRegisterTime,
            clearLocalDrafts,
            startFromScratch,
            resetMockState,
        ]
    );

    if (!isMockMode) {
        return <>{children}</>;
    }

    return <MockContext.Provider value={value}>{children}</MockContext.Provider>;
};

export function useMock(): MockContextType | null {
    return useContext(MockContext);
}

export function useMockClock() {
    const mock = useContext(MockContext);
    const getNow = useCallback((): Date => {
        if (mock) return mock.getCurrentTime();
        return new Date();
    }, [mock]);

    return {
        getNow,
        clockVersion: mock?.clockVersion ?? 0,
        isCustomTime: mock?.isCustomTime ?? false,
        isTimePaused: mock?.state.isTimePaused ?? false,
    };
}
