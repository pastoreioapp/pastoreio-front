"use client";

import { theme } from "@/ui/utils/theme";

type Props = {
    /** Evita ids repetidos quando há mais de uma paisagem na mesma tela. */
    prefixo: string;
};

/**
 * Elementos reutilizados pelas paisagens do sistema (login, menu lateral e banner).
 * Deve ficar dentro de um `<defs>`; use com `<use href="#<prefixo>-arvore" />`.
 * Todos têm a base em y=0, o que facilita apoiá-los nas colinas.
 */
export function SimbolosPaisagem({ prefixo }: Props) {
    const { accent, surface, visitor, common, grey } = theme.palette;

    return (
        <>
            <path id={`${prefixo}-ave`} d="M-16-5Q-5-6 0 1Q5-6 16-5Q5-3 0 5Q-5-3-16-5" />
            <g id={`${prefixo}-arvore`}>
                <path d="M-2 0V-14C-25-17-6-102 0-102S25-17 2-14V0Z" />
                <path fill={common.white} opacity=".12" d="M0-102C-6-102-25-17-2-14Z" />
            </g>
            <g id={`${prefixo}-ovelha`}>
                <ellipse rx="38" ry="5" fill={grey[600]} opacity=".44" />
                <path fill={grey[600]} d="M-22-20H-9L-12 0H-17ZM9-20H20L16 0H11Z" />
                <path fill={visitor.bg} d="M-29-30Q-32-42-21-43Q-16-53-5-48Q6-55 14-46Q26-47 28-35Q36-26 27-18Q25-9 14-10Q7-4-2-9Q-14-4-21-13Q-32-14-29-23Q-34-26-29-30Z" />
                <path fill={surface.brandSoftBlue} d="M-29-23Q-23-14-16-19Q-7-12 0-17Q16-11 27-24V-18Q25-9 14-10Q7-4-2-9Q-14-4-21-13Q-32-14-29-23Z" />
                <path fill={grey[600]} d="M21-34Q12-39 9-33Q12-28 19-29C18-8 38-7 37-30Q44-30 45-36Q38-40 34-35Q27-40 21-34Z" />
                <path fill={visitor.bg} d="M18-36Q19-43 25-42Q32-46 36-38Q34-31 27-34Q21-31 18-36Z" />
            </g>
            <g id={`${prefixo}-igreja`}>
                <path fill={visitor.bg} d="M15-48V-82H37V-48ZM0 0V-40L26-63L52-40V0Z" />
                <path fill={surface.brandSoftBlue} d="M52 0V-40H109V0Z" />
                <path fill={accent.blueDeep} d="M11-82L26-109L41-82ZM-6-38L26-66H84L115-38H52L26-58L1-38ZM18 0V-19A8 8 0 0 1 34-19V0ZM23-69V-75A3 3 0 0 1 29-75V-69ZM66-14V-25H73V-14ZM87-14V-25H94V-14Z" />
                <path stroke={accent.blueDeep} strokeWidth="3" d="M26-103V-122M19-116H33" />
            </g>
            <path id={`${prefixo}-capim`} d="M0 0Q-6-14-13-17Q-3-15 0-7Q-1-21 4-25L3-7Q8-14 15-13Q8-9 5 0Z" />
        </>
    );
}
