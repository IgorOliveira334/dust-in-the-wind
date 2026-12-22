import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RecoverPage } from './recover.page';

describe('RecoverPage', () => {
  let component: RecoverPage;
  let fixture: ComponentFixture<RecoverPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecoverPage],
      providers: [provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(RecoverPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('should create', () => expect(component).toBeTruthy());

  it('rejects an invalid email before sending a recovery request', async () => {
    component.email = 'email-invalido';
    await component.recoverPassword();
    expect(component.isError).toBeTrue();
    expect(component.message).toBe('Informe um endereço de e-mail válido.');
    expect(component.loading).toBeFalse();
  });

  it('rejects a new password shorter than 12 characters', async () => {
    component.token = 'valid-reset-token';
    component.password = 'curta';
    component.confirmPassword = 'curta';
    await component.recoverPassword();
    expect(component.isError).toBeTrue();
    expect(component.message).toBe('A senha deve ter pelo menos 12 caracteres e no máximo 72 bytes em UTF-8.');
    expect(component.loading).toBeFalse();
  });

  it('rejects a new password exceeding 72 UTF-8 bytes', async () => {
    component.token = 'valid-reset-token';
    component.password = 'á'.repeat(37);
    component.confirmPassword = component.password;
    await component.recoverPassword();
    expect(component.isError).toBeTrue();
    expect(component.message).toBe('A senha deve ter pelo menos 12 caracteres e no máximo 72 bytes em UTF-8.');
    expect(component.loading).toBeFalse();
  });

  it('rejects a password confirmation that does not match', async () => {
    component.token = 'valid-reset-token';
    component.password = 'senha-segura-123';
    component.confirmPassword = 'senha-diferente-123';
    await component.recoverPassword();
    expect(component.isError).toBeTrue();
    expect(component.message).toBe('As senhas não coincidem.');
    expect(component.loading).toBeFalse();
  });
});