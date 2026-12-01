import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { StreakGoalCardComponent } from './streak-goal-card.component';

describe('StreakGoalCardComponent', () => {
  let component: StreakGoalCardComponent;
  let fixture: ComponentFixture<StreakGoalCardComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(StreakGoalCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
