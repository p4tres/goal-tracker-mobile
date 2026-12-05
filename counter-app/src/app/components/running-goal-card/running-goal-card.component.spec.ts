import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Entry } from '../../models/entry';
import type { Goal } from '../../models/goal';

import { RunningGoalCardComponent } from './running-goal-card.component';

const today = new Date().toISOString();
const goal: Goal = { id: 'g1', name: '100 km', type: 'running', active: true, config: { target_km_per_month: 100 } };
const entries: Entry[] = [
  { id: 'e1', goalId: 'g1', date: today, type: 'running', data: { name: 'Ranný beh', distance_km: 5.2 } },
  { id: 'e2', goalId: 'g1', date: today, type: 'running', data: { name: 'Dlhý beh', distance_km: 12 } },
];

describe('RunningGoalCardComponent', () => {
  let fixture: ComponentFixture<RunningGoalCardComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(RunningGoalCardComponent);
    fixture.componentRef.setInput('goal', goal);
    fixture.componentRef.setInput('entries', entries);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('zobrazí km tento mesiac a zoznam behov', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('17.2 / 100 km tento mesiac (17 %)');
    expect(text).toContain('Ranný beh');
    expect(text).toContain('Dlhý beh');
  });

  it('bez behov zobrazí prázdny stav', () => {
    fixture.componentRef.setInput('entries', []);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Zatial ziadne behy');
  });
});
