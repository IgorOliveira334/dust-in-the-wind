import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideIonicAngular, ToastController } from '@ionic/angular';
import { provideRouter } from '@angular/router';
import { LoginPage } from './login.page';
import { ApiCommandoService } from '../api-commando.service';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let createToast: jasmine.Spy;

  beforeEach(async () => {
    createToast = jasmine.createSpy('create').and.resolveTo({
      present: jasmine.createSpy('present').and.resolveTo(undefined)
    });

    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        {
          provide: ApiCommandoService,
          useValue: {
            set: jasmine.createSpy('set').and.resolveTo(undefined),
            get: jasmine.createSpy('get').and.resolveTo(null)
          }
        },
        {
          provide: ToastController,
          useValue: { create: createToast }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have empty email and password initially', () => {
    expect(component.email).toBe('');
    expect(component.password).toBe('');
  });

  it('should render the login form controls', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.logo-container')).toBeTruthy();
    expect(compiled.querySelector('.logo ion-img')).toBeTruthy();
    expect(compiled.querySelector('ion-label[position="stacked"]')).toBeTruthy();
    expect(compiled.querySelectorAll('ion-button').length).toBe(2);
    expect(compiled.querySelector('.forgot-password button')).toBeTruthy();
  });

  it('rejects submission when email or password is missing', async () => {
    component.email = 'igor@example.com';
    component.password = '';

    await component.login();

    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: 'Preencha o e-mail e a senha.',
      color: 'warning'
    }));
    expect(component.loading).toBeFalse();
  });

  it('rejects an invalid email before sending a request', async () => {
    component.email = 'email-invalido';
    component.password = 'senha-segura-123';

    await component.login();

    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: 'Digite um e-mail válido.',
      color: 'warning'
    }));
    expect(component.loading).toBeFalse();
  });

  it('does not start a second login while a request is in progress', async () => {
    component.email = 'igor@example.com';
    component.password = 'senha-segura-123';
    component.loading = true;

    await component.login();

    expect(createToast).not.toHaveBeenCalled();
    expect(component.loading).toBeTrue();
  });
});
