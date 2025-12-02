import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Delrec } from './delrec';

describe('Delrec', () => {
  let component: Delrec;
  let fixture: ComponentFixture<Delrec>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Delrec]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Delrec);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
