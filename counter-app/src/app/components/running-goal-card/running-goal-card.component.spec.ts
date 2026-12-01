import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { RunningGoalCardComponent } from './running-goal-card.component';

describe('RunningGoalCardComponent', () => {
  let component: RunningGoalCardComponent;
  let fixture: ComponentFixture<RunningGoalCardComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(RunningGoalCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
