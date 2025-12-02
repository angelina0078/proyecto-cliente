import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InicioSComponent } from './inicio-s.component';

describe('InicioSComponent', () => {
  let component: InicioSComponent;
  let fixture: ComponentFixture<InicioSComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InicioSComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InicioSComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
