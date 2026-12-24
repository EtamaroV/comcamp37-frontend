export type MockResultStatus = 'fail' | 'pass' | 'reserve' | 'waiting_for_announcement';

export type MockFileType =
    | 'file_face'
    | 'file_national_id'
    | 'file_pp_1'
    | 'file_pp_7'
    | 'file_parent_permission'
    | 'payment_evidence';

export interface MockFileRecord {
    file_url: string;
    file_originalname: string;
}

export interface MockUser {
    id: string;
    name: string;
    email: string;
    image?: string;
}

export const MOCK_DOC_FILE_TYPES: MockFileType[] = [
    'file_face',
    'file_national_id',
    'file_pp_1',
    'file_pp_7',
    'file_parent_permission',
];

export const defaultMockUser: MockUser = {
    id: "mock-1",
    name: "Mock User",
    email: "mock@test.com",
    image: "/gooseNick.png",
};

export function createDefaultMockFiles(): Record<MockFileType, MockFileRecord | null> {
    return {
        file_face: {
            file_url: "/gooseNick.png",
            file_originalname: "mock_face.png",
        },
        file_national_id: {
            file_url: "/Comcamp-Logo.png",
            file_originalname: "mock_national_id.png",
        },
        file_pp_1: {
            file_url: "/Comcamp-Logo.png",
            file_originalname: "mock_pp1.png",
        },
        file_pp_7: {
            file_url: "/Comcamp-Logo.png",
            file_originalname: "mock_pp7.png",
        },
        file_parent_permission: {
            file_url: "/Comcamp-Logo.png",
            file_originalname: "mock_parent_permission.png",
        },
        payment_evidence: null,
    };
}

export interface MockStudentInfo {
    std_application_id: string;
    std_info_prefix: string;
    std_info_first_name: string;
    std_info_last_name: string;
    std_info_nick_name: string;
    std_info_age: number;
    std_info_birthdate: string;
    std_info_gender: string;
    std_info_sexuality: string;
    std_info_religion: string;
    std_info_phone_number: string;
    std_info_education_level: string;
    std_info_education_institute: string;
    std_info_education_plan: string;
    std_info_grade_gpax: string;
    std_info_grade_math: string;
    std_info_grade_sci: string;
    std_info_grade_eng: string;
    std_info_parent_fullname: string;
    std_info_parent_relation: string;
    std_info_parent_phone_number: string;
    std_info_have_participated: boolean;
    std_info_have_laptop: boolean;
    std_info_can_participate_every_day: boolean;
    std_info_medical_insurance: string;
    std_info_chronic_disease: string;
    std_info_drug_allergy: string;
    std_info_food_allergy: string;
    std_info_blood_group: string;
    std_info_address: string;
    std_info_shirt_size: string;
    std_info_travel_plan: string;
    std_info_laptop_os: string;
    std_info_have_tablet: boolean;
    std_info_have_mouse: boolean;
    created_at: string;
    updated_at: string;
}

export interface MockRegisAnswer {
    std_application_id: string;
    std_regis_answer_id: number;
    std_regis_answer_section: string;
    std_regis_answer: string;
    created_at: string;
    updated_at: string;
}

export interface MockAcademicAnswer {
    std_application_id: string;
    std_academic_answer_id: number;
    std_academic_answer_section: string;
    std_academic_answer: string;
    created_at: string;
    updated_at: string;
}

export interface MockAcademicChaosAnswer {
    std_application_id: string;
    std_academic_chaos_answer_id: number;
    std_academic_chaos_answer_section: string;
    std_academic_chaos_answer: string;
    created_at: string;
    updated_at: string;
}

const DEFAULT_MOCK_APPLICATION: MockApplicationData = {
    "std_application_id": "asdasdasd-asdasdasd-asda-sdasd-as-TEST",
    "std_application_submit": false,
    "std_application_confirm": false,
    "std_application_abort_reason": null,
    "std_application_pass": false,
    "std_application_result": "waiting_for_announcement",
    "stf_application_allow_confirm": false,
    "std_user_id": "52OGkDlnNKyvbrDmcBaVEuFJQA5Pea5l",
    "created_at": "2026-02-08T20:27:19.167Z",
    "updated_at": "2026-02-21T06:36:53.330Z",
    "std_info": {
        "std_application_id": "asdasdasd-asdasdasd-asda-sdasd-as-TEST",
        "std_info_prefix": "",
        "std_info_first_name": "ห่านน้อย",
        "std_info_last_name": "คอยรัก",
        "std_info_nick_name": "นามสมมุติ",
        "std_info_age": 19,
        "std_info_birthdate": "2006-08-12",
        "std_info_gender": "male",
        "std_info_sexuality": "",
        "std_info_religion": "",
        "std_info_phone_number": "0123456789",
        "std_info_education_level": "มัธยมศึกษาปีที่ 5",
        "std_info_education_institute": "โรงเรียน",
        "std_info_education_plan": "วิทยาศาสตร์ - คณิตศาสตร์",
        "std_info_grade_gpax": "",
        "std_info_grade_math": "",
        "std_info_grade_sci": "",
        "std_info_grade_eng": "",
        "std_info_parent_fullname": "",
        "std_info_parent_relation": "",
        "std_info_parent_phone_number": "",
        "std_info_have_participated": false,
        "std_info_have_laptop": false,
        "std_info_can_participate_every_day": false,
        "std_info_medical_insurance": "",
        "std_info_chronic_disease": "",
        "std_info_drug_allergy": "",
        "std_info_food_allergy": "",
        "std_info_blood_group": "",
        "std_info_address": "",
        "std_info_shirt_size": "",
        "std_info_travel_plan": "",
        "std_info_laptop_os": "",
        "std_info_have_tablet": false,
        "std_info_have_mouse": false,
        "created_at": "2026-02-08T20:27:19.805Z",
        "updated_at": "2026-02-20T17:18:58.267Z"
    },
    "std_file": [],
    "std_regis_question": [{
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_regis_answer_id": 48,
        "std_regis_answer_section": "regis_1",
        "std_regis_answer": "https://etamarov.mesadasdasdasdaf sadfa",
        "created_at": "2026-02-17T16:28:58.355Z",
        "updated_at": "2026-02-20T05:51:25.405Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_regis_answer_id": 49,
        "std_regis_answer_section": "regis_2",
        "std_regis_answer": "2 asdsadad",
        "created_at": "2026-02-17T16:28:58.617Z",
        "updated_at": "2026-02-20T05:51:25.652Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_regis_answer_id": 50,
        "std_regis_answer_section": "regis_3",
        "std_regis_answer": "3 xocvoiovosv",
        "created_at": "2026-02-17T16:28:58.861Z",
        "updated_at": "2026-02-20T05:51:25.896Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_regis_answer_id": 51,
        "std_regis_answer_section": "regis_4",
        "std_regis_answer": "4 asldkalsdlasmd",
        "created_at": "2026-02-17T16:28:59.103Z",
        "updated_at": "2026-02-20T05:51:26.139Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_regis_answer_id": 52,
        "std_regis_answer_section": "regis_5",
        "std_regis_answer": "5 az,cz,cv",
        "created_at": "2026-02-17T16:28:59.348Z",
        "updated_at": "2026-02-20T05:51:26.382Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_regis_answer_id": 53,
        "std_regis_answer_section": "regis_6",
        "std_regis_answer": "6 GG",
        "created_at": "2026-02-17T16:28:59.592Z",
        "updated_at": "2026-02-20T05:51:26.625Z"
    }],
    "std_academic_question": [{
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 47,
        "std_academic_answer_section": "academic_1",
        "std_academic_answer": "1asd",
        "created_at": "2026-02-17T16:55:19.142Z",
        "updated_at": "2026-02-21T06:07:59.481Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 49,
        "std_academic_answer_section": "academic_201",
        "std_academic_answer": "2asd",
        "created_at": "2026-02-21T04:20:38.644Z",
        "updated_at": "2026-02-21T06:07:59.735Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 50,
        "std_academic_answer_section": "academic_202",
        "std_academic_answer": "3asd",
        "created_at": "2026-02-21T04:20:38.899Z",
        "updated_at": "2026-02-21T06:07:59.979Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 51,
        "std_academic_answer_section": "academic_203",
        "std_academic_answer": "4asd",
        "created_at": "2026-02-21T04:20:39.146Z",
        "updated_at": "2026-02-21T06:08:00.224Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 59,
        "std_academic_answer_section": "academic_3",
        "std_academic_answer": "5asd",
        "created_at": "2026-02-21T04:23:53.079Z",
        "updated_at": "2026-02-21T06:08:00.467Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 52,
        "std_academic_answer_section": "academic_4",
        "std_academic_answer": "6asd",
        "created_at": "2026-02-21T04:20:39.393Z",
        "updated_at": "2026-02-21T06:08:00.713Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 53,
        "std_academic_answer_section": "academic_5",
        "std_academic_answer": "7asd",
        "created_at": "2026-02-21T04:20:39.641Z",
        "updated_at": "2026-02-21T06:08:00.958Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 54,
        "std_academic_answer_section": "academic_6",
        "std_academic_answer": "8asd",
        "created_at": "2026-02-21T04:20:39.887Z",
        "updated_at": "2026-02-21T06:08:01.204Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 55,
        "std_academic_answer_section": "academic_7",
        "std_academic_answer": "9asd",
        "created_at": "2026-02-21T04:20:40.136Z",
        "updated_at": "2026-02-21T06:08:01.449Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 56,
        "std_academic_answer_section": "academic_8",
        "std_academic_answer": "10asd",
        "created_at": "2026-02-21T04:20:40.383Z",
        "updated_at": "2026-02-21T06:08:01.693Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 57,
        "std_academic_answer_section": "academic_9",
        "std_academic_answer": "11asd",
        "created_at": "2026-02-21T04:20:40.630Z",
        "updated_at": "2026-02-21T06:08:01.938Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_answer_id": 58,
        "std_academic_answer_section": "academic_10",
        "std_academic_answer": "12asd",
        "created_at": "2026-02-21T04:20:40.876Z",
        "updated_at": "2026-02-21T06:08:02.181Z"
    }],
    "std_academic_chaos_question": [{
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_chaos_answer_id": 1,
        "std_academic_chaos_answer_section": "aptitude_101",
        "std_academic_chaos_answer": "101",
        "created_at": "2026-02-21T04:29:04.182Z",
        "updated_at": "2026-02-21T04:29:04.182Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_chaos_answer_id": 2,
        "std_academic_chaos_answer_section": "aptitude_102",
        "std_academic_chaos_answer": "",
        "created_at": "2026-02-21T04:29:04.435Z",
        "updated_at": "2026-02-21T04:29:04.435Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_chaos_answer_id": 3,
        "std_academic_chaos_answer_section": "aptitude_201",
        "std_academic_chaos_answer": "201",
        "created_at": "2026-02-21T04:29:04.687Z",
        "updated_at": "2026-02-21T04:29:04.687Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_chaos_answer_id": 4,
        "std_academic_chaos_answer_section": "aptitude_202",
        "std_academic_chaos_answer": "202",
        "created_at": "2026-02-21T04:29:04.935Z",
        "updated_at": "2026-02-21T04:29:04.935Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_chaos_answer_id": 5,
        "std_academic_chaos_answer_section": "aptitude_203",
        "std_academic_chaos_answer": "203",
        "created_at": "2026-02-21T04:29:05.184Z",
        "updated_at": "2026-02-21T04:29:05.184Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_chaos_answer_id": 6,
        "std_academic_chaos_answer_section": "aptitude_301",
        "std_academic_chaos_answer": "301",
        "created_at": "2026-02-21T04:29:05.431Z",
        "updated_at": "2026-02-21T04:29:05.431Z"
    }, {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_academic_chaos_answer_id": 7,
        "std_academic_chaos_answer_section": "aptitude_302",
        "std_academic_chaos_answer": "302",
        "created_at": "2026-02-21T04:29:05.679Z",
        "updated_at": "2026-02-21T04:29:05.679Z"
    }],
    "std_status": {
        "std_application_id": "a84e2b4f-7804-4839-8fef-b9842184a756",
        "std_status_info_done": true,
        "std_status_file_done": true,
        "std_status_regis_question_done": true,
        "std_status_acdemic_question_done": true,
        "std_status_academic_chaos_question_done": true,
        "std_status_payment_done": false,
        "stf_regis_question_checked": false,
        "stf_academic_question_checked": false,
        "std_info_note": null,
        "stf_question_result": null,
        "stf_question_result_detail": null,
        "created_at": "2026-02-08T20:27:19.931Z",
        "updated_at": "2026-02-21T06:08:02.554Z"
    }
};

export interface MockStudentStatus {
    std_application_id: string;
    std_status_info_done: boolean;
    std_status_file_done: boolean;
    std_status_regis_question_done: boolean;
    std_status_acdemic_question_done: boolean;
    std_status_academic_chaos_question_done: boolean;
    std_status_payment_done: boolean;
    stf_regis_question_checked: boolean;
    stf_academic_question_checked: boolean;
    std_info_note: string | null;
    stf_question_result: string | null;
    stf_question_result_detail: string | null;
    created_at: string;
    updated_at: string;
}

export interface MockApplicationData {
    std_application_id: string;
    std_application_submit: boolean;
    std_application_confirm: boolean;
    std_application_abort_reason: string | null;
    std_application_pass: boolean;
    std_application_result: MockResultStatus;
    stf_application_allow_confirm: boolean;
    std_user_id: string;
    created_at: string;
    updated_at: string;
    std_info: MockStudentInfo;
    std_file: MockFileRecord[];
    std_regis_question: MockRegisAnswer[];
    std_academic_question: MockAcademicAnswer[];
    std_academic_chaos_question: MockAcademicChaosAnswer[];
    std_status: MockStudentStatus;
}

export function createDefaultMockApplication(): MockApplicationData {
    return JSON.parse(JSON.stringify(DEFAULT_MOCK_APPLICATION)) as MockApplicationData;
}

export function createEmptyMockFiles(): Record<MockFileType, MockFileRecord | null> {
    return {
        file_face: null,
        file_national_id: null,
        file_pp_1: null,
        file_pp_7: null,
        file_parent_permission: null,
        payment_evidence: null,
    };
}

export function createEmptyMockApplication(
    userId: string = defaultMockUser.id,
    nowIso: string = new Date().toISOString()
): MockApplicationData {
    const appId = `app-${Date.now()}`;
    return {
        std_application_id: appId,
        std_application_submit: false,
        std_application_confirm: false,
        std_application_abort_reason: null,
        std_application_pass: false,
        std_application_result: "waiting_for_announcement",
        stf_application_allow_confirm: false,
        std_user_id: userId,
        created_at: nowIso,
        updated_at: nowIso,
        std_info: {
            std_application_id: appId,
            std_info_prefix: "",
            std_info_first_name: "",
            std_info_last_name: "",
            std_info_nick_name: "",
            std_info_age: 0,
            std_info_birthdate: "",
            std_info_gender: "",
            std_info_sexuality: "",
            std_info_religion: "",
            std_info_phone_number: "",
            std_info_education_level: "",
            std_info_education_institute: "",
            std_info_education_plan: "",
            std_info_grade_gpax: "",
            std_info_grade_math: "",
            std_info_grade_sci: "",
            std_info_grade_eng: "",
            std_info_parent_fullname: "",
            std_info_parent_relation: "",
            std_info_parent_phone_number: "",
            std_info_have_participated: false,
            std_info_have_laptop: false,
            std_info_can_participate_every_day: false,
            std_info_medical_insurance: "",
            std_info_chronic_disease: "",
            std_info_drug_allergy: "",
            std_info_food_allergy: "",
            std_info_blood_group: "",
            std_info_address: "",
            std_info_shirt_size: "",
            std_info_travel_plan: "",
            std_info_laptop_os: "",
            std_info_have_tablet: false,
            std_info_have_mouse: false,
            created_at: nowIso,
            updated_at: nowIso,
        },
        std_file: [],
        std_regis_question: [],
        std_academic_question: [],
        std_academic_chaos_question: [],
        std_status: {
            std_application_id: appId,
            std_status_info_done: false,
            std_status_file_done: false,
            std_status_regis_question_done: false,
            std_status_acdemic_question_done: false,
            std_status_academic_chaos_question_done: false,
            std_status_payment_done: false,
            stf_regis_question_checked: false,
            stf_academic_question_checked: false,
            std_info_note: null,
            stf_question_result: null,
            stf_question_result_detail: null,
            created_at: nowIso,
            updated_at: nowIso,
        },
    };
}