import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { NewEntry } from '../../models/entry';
import type { Goal } from '../../models/goal';

import { AddEntryFormComponent } from './add-entry-form.component';

const book: Goal = { id: 'g1', name: 'Duna', type: 'book', active: true, config: { pages_total: 412 } };

describe('AddEntryFormComponent', () => {
  let component: AddEntryFormComponent;
  let fixture: ComponentFixture<AddEntryFormComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEntryFormComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('goal', book);
    fixture.componentRef.setInput('entries', []);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('neuloží knihu s 0 stranami', () => {
    const emitted: NewEntry[] = [];
    component.saved.subscribe((entry) => emitted.push(entry));
    component.pagesRead = 0;

    component.save();

    expect(emitted).toEqual([]);
    expect(component.errorMessage).not.toBe('');
  });

  it('pošle záznam knihy a vynuluje formulár', () => {
    const emitted: NewEntry[] = [];
    component.saved.subscribe((entry) => emitted.push(entry));
    component.pagesRead = 25;

    component.save();

    expect(emitted).toEqual([{ type: 'book', data: { pages_read: 25 } }]);
    expect(component.pagesRead).toBeNull();
  });
});
