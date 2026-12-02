export type GoalType = 'book' | 'streak' | 'running' | 'gym'


export interface GoalConfig {
    pages_total?: number;
    habit_name?: string;
    target_km_per_month?: number;
}
export interface Goal {
    id: number;
    type: GoalType;
    name : string;
    active: boolean;
    config: GoalConfig;
}

export type NewGoal = Pick<Goal, 'name' | 'type' | 'config'>;