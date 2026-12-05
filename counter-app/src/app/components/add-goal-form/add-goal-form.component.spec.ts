import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { AddGoalFormComponent } from './add-goal-form.component';

describe('AddGoalFormComponent', () => {
  let component: AddGoalFormComponent;
  let fixture: ComponentFixture<AddGoalFormComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AddGoalFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
