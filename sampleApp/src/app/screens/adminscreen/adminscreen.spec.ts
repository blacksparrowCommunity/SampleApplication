import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Adminscreen } from './adminscreen';

describe('Adminscreen', () => {
  let component: Adminscreen;
  let fixture: ComponentFixture<Adminscreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Adminscreen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Adminscreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
