"use client"

import {useEffect, useState} from "react";
import { useMockClock } from "@/contexts/MockContext";
import { isMockMode } from "@/lib/mock-config";

export const REGIS_EXPIRED_DATE = process.env.NEXT_PUBLIC_TIME_END_REGIS || "2026-03-10T23:59:59+07:00";

export interface TimerStatus {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isUrgent: boolean;
    isExpired: boolean | null;
}

export const useCountdown = (targetDate:string) => {
    const { getNow, clockVersion, isTimePaused } = useMockClock();
    const [status, setStatus] = useState<TimerStatus>({
        days: 0, hours: 0, minutes: 0, seconds: 0,
        isUrgent: false, isExpired: false
    });

    useEffect(() => {
        const updateStatus = () => {
            const diff: number = new Date(targetDate).getTime() - getNow().getTime();
            if (diff <= 0) {
                setStatus({
                    days: 0,
                    hours: 0,
                    minutes: 0,
                    seconds: 0,
                    isUrgent: false,
                    isExpired: true,
                });
                return true;
            } else {
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                setStatus({
                    days,
                    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((diff / 1000 / 60) % 60),
                    seconds: Math.floor((diff / 1000) % 60),
                    isUrgent: days < 1,
                    isExpired: false
                });
                return false;
            }
        };

        const expired = updateStatus();
        if (expired && !isMockMode) return;
        if (isTimePaused) return;

        const timer = setInterval(() => {
            const nowExpired = updateStatus();
            if (nowExpired && !isMockMode) {
                clearInterval(timer);
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [targetDate, clockVersion, isTimePaused, getNow]);

    return status;
};