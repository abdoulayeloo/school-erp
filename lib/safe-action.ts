import { z } from "zod";

export type CustomResult<T> = {
    success: boolean;
    data?: T;
    error?: string;
    fieldErrors?: Record<string, string[]>;
};

// Alias specifically for the return type of services
export type SafeResult<T> = CustomResult<T>;

export function success<T>(data: T): SafeResult<T> {
    return { success: true, data };
}

export function error<T>(message: string): SafeResult<T> {
    return { success: false, error: message };
}

export const safeAction = <T, S extends z.ZodSchema>(
    schema: S,
    action: (data: z.infer<S>) => Promise<SafeResult<T>>
) => {
    return async (data: z.infer<S>): Promise<SafeResult<T>> => {
        const validated = schema.safeParse(data);
        if (!validated.success) {
            const fieldErrors = validated.error.flatten().fieldErrors;
            return {
                success: false,
                error: "Validation failed",
                fieldErrors: fieldErrors as Record<string, string[]>,
            };
        }
        return action(validated.data);
    };
};
