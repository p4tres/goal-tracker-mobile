import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GymGoalCardComponent } from './gym-goal-card.component';

describe('GymGoalCardComponent', () => {
  let component: GymGoalCardComponent;
  let fixture: ComponentFixture<GymGoalCardComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GymGoalCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
