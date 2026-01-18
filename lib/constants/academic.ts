export enum SchoolCycle {
    PRESCOLAIRE = "PRESCOLAIRE",
    ELEMENTAIRE = "ELEMENTAIRE",
    MOYEN = "MOYEN",
    SECONDAIRE = "SECONDAIRE",
}

export enum Gender {
    MALE = "MALE",
    FEMALE = "FEMALE",
}

export enum PaymentMethod {
    WAVE = "WAVE",
    ORANGE_MONEY = "ORANGE_MONEY",
    CASH = "CASH",
    BANK_TRANSFER = "BANK_TRANSFER",
}

export enum FeeType {
    INSCRIPTION = "INSCRIPTION",
    TUITION = "TUITION",
    TRANSPORT = "TRANSPORT",
    CANTEEN = "CANTEEN",
    OTHER = "OTHER",
}

/**
 * List of levels per cycle in the Senegalese education system.
 */
export const LEVELS_BY_CYCLE: Record<SchoolCycle, string[]> = {
    [SchoolCycle.PRESCOLAIRE]: ["TPS", "PS", "MS", "GS"],
    [SchoolCycle.ELEMENTAIRE]: ["CI", "CP", "CE1", "CE2", "CM1", "CM2"],
    [SchoolCycle.MOYEN]: ["6ème", "5ème", "4ème", "3ème"],
    [SchoolCycle.SECONDAIRE]: ["2nde", "1ère", "Terminale"],
};
