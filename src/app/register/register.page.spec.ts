import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideIonicAngular, ToastController } from '@ionic/angular';
import { provideRouter } from "@angular/router";
import { ApiCommandoService } from "../api-commando.service";
import { RegisterPage } from "./register.page";

describe("RegisterPage", () => {
  let component: RegisterPage;
  let fixture: ComponentFixture<RegisterPage>;
  let createToast: jasmine.Spy;

  beforeEach(async () => {
    createToast = jasmine.createSpy("create").and.resolveTo({
      present: jasmine.createSpy("present").and.resolveTo(undefined)
    });

    await TestBed.configureTestingModule({
      imports: [RegisterPage],
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        {
          provide: ApiCommandoService,
          useValue: {
            set: jasmine.createSpy("set").and.resolveTo(undefined),
            get: jasmine.createSpy("get").and.resolveTo(null),
            remove: jasmine.createSpy("remove").and.resolveTo(undefined)
          }
        },
        { provide: ToastController, useValue: { create: createToast } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it("should create", () => expect(component).toBeTruthy());

  it("rejects submission when a required field is missing", async () => {
    component.name = "Igor";
    component.email = "igor@example.com";
    component.password = "senha-segura-123";
    component.confirmPassword = "";
    await component.register();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "Preencha todos os campos.", color: "warning"
    }));
    expect(component.loading).toBeFalse();
  });

  it("rejects an invalid email before sending a request", async () => {
    component.name = "Igor";
    component.email = "email-invalido";
    component.password = "senha-segura-123";
    component.confirmPassword = "senha-segura-123";
    await component.register();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "Digite um e-mail válido.", color: "warning"
    }));
    expect(component.loading).toBeFalse();
  });

  it("rejects a password shorter than 12 characters", async () => {
    component.name = "Igor";
    component.email = "igor@example.com";
    component.password = "curta";
    component.confirmPassword = "curta";
    await component.register();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "A senha deve ter pelo menos 12 caracteres.", color: "warning"
    }));
    expect(component.loading).toBeFalse();
  });

  it("rejects passwords exceeding 72 UTF-8 bytes", async () => {
    component.name = "Igor";
    component.email = "igor@example.com";
    component.password = "á".repeat(37);
    component.confirmPassword = component.password;
    await component.register();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "A senha deve ter no máximo 72 bytes em UTF-8.", color: "warning"
    }));
    expect(component.loading).toBeFalse();
  });

  it("rejects a password confirmation that does not match", async () => {
    component.name = "Igor";
    component.email = "igor@example.com";
    component.password = "senha-segura-123";
    component.confirmPassword = "outra-senha-segura";
    await component.register();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "As senhas não coincidem.", color: "warning"
    }));
    expect(component.loading).toBeFalse();
  });
});