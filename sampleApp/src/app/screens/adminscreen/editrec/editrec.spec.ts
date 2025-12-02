import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Editrec } from './editrec';

describe('Editrec', () => {
  let component: Editrec;
  let fixture: ComponentFixture<Editrec>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Editrec]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Editrec);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
