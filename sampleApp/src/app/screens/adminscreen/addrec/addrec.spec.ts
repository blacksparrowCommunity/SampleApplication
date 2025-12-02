import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Addrec } from './addrec';

describe('Addrec', () => {
  let component: Addrec;
  let fixture: ComponentFixture<Addrec>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Addrec]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Addrec);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
