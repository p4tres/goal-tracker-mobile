import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Entry } from '../../models/entry';
import type { Goal } from '../../models/goal';
import { StreakGoalCardComponent } from './streak-goal-card.component';
import { HtmlReporterOptions } from '@playwright/test';

function daysAgo(days: number): string{
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

const goal: Goal = { id: 'g1', name: 'Bez cukru', type: 'streak', active: true, config: { habit_name: 'Žiadny cukor' } };
const entries: Entry[] = [
  { id: 'e1', goalId: 'g1', date: daysAgo(0), type: 'streak', data: { status: 'ok' } },
  { id: 'e2', goalId: 'g1', date: daysAgo(1), type: 'streak', data: { status: 'ok' } },
  { id: 'e3', goalId: 'g1', date: daysAgo(2), type: 'streak', data: { status: 'relapse' } },
];

describe('StreakGoalCardComponent', () => {
  let fixture: ComponentFixture<StreakGoalCardComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(StreakGoalCardComponent);
    fixture.componentRef.setInput('goal', goal);
    fixture.componentRef.setInput('entries', entries);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('zobrazi aktualnu seriu', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Aktualny streak: 2 dni');
  })
})