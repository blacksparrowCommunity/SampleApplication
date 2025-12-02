import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Userscreen } from './userscreen';

describe('Userscreen', () => {
  let component: Userscreen;
  let fixture: ComponentFixture<Userscreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Userscreen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Userscreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
