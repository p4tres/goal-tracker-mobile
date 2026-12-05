import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Entry } from '../../models/entry';
import type { Goal } from '../../models/goal';

import { BookGoalCardComponent } from './book-goal-card.component';

const goal: Goal = { id: 'g1', name: 'Duna', type: 'book', active: true, config: { pages_total: 412 } };
const entries: Entry[] = [
  { id: 'e1', goalId: 'g1', date: '2026-11-20', type: 'book', data: { pages_read: 30 } },
  { id: 'e2', goalId: 'g1', date: '2026-11-22', type: 'book', data: { pages_read: 45 } },
];

describe('BookGoalCardComponent', () => {
  let fixture: ComponentFixture<BookGoalCardComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BookGoalCardComponent);
    fixture.componentRef.setInput('goal', goal);
    fixture.componentRef.setInput('entries', entries);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('zobrazi precitane strany a percenta', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Duna');
    expect(text).toContain('75 / 412 strán (18 %)');
  });
});
