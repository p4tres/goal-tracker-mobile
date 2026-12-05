import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Entry } from '../../models/entry';
import type { Goal } from '../../models/goal';

import { GymGoalCardComponent } from './gym-goal-card.component';

const goal: Goal = { id: 'g1', name: 'Cecky', type: 'gym', active: true, config: {} };
const entries: Entry[] = [
  {
    id: 'e1',
    goalId: 'g1',
    date: '2026-12-01',
    type: 'gym',
    data: {
      name: 'Push',
      exercises: [
        {
          name: 'Bench press',
          sets: [
            { reps: 8, weight: 80 },
            { reps: 6, weight: 90 },
          ],
        },
      ],
    },
  },
];

describe('GymGoalCardComponent', () => {
  let fixture: ComponentFixture<GymGoalCardComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GymGoalCardComponent);
    fixture.componentRef.setInput('goal', goal);
    fixture.componentRef.setInput('entries', entries);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('zobrazí tréning, cvik a očíslované série', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Push');
    expect(text).toContain('Bench press');
    expect(text).toContain('1. séria: 8 × 80 kg');
    expect(text).toContain('2. séria: 6 × 90 kg');
  });

  it('bez tréningov zobrazí prázdny stav', () => {
    fixture.componentRef.setInput('entries', []);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Zatial ziadne treningy.');
  });
});
