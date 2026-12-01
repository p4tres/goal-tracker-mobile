import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { BookGoalCardComponent } from './book-goal-card.component';

describe('BookGoalCardComponent', () => {
  let component: BookGoalCardComponent;
  let fixture: ComponentFixture<BookGoalCardComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BookGoalCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
