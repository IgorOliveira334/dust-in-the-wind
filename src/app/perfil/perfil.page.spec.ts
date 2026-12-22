import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideIonicAngular, ToastController } from "@ionic/angular";
import { Router, provideRouter } from "@angular/router";
import { ApiCommandoService } from "../api-commando.service";
import { PerfilPage } from "./perfil.page";

describe("PerfilPage", () => {
  let component: PerfilPage;
  let fixture: ComponentFixture<PerfilPage>;
  let storage: jasmine.SpyObj<Pick<ApiCommandoService, "get" | "set" | "remove">>;
  let createToast: jasmine.Spy;

  beforeEach(async () => {
    storage = jasmine.createSpyObj("ApiCommandoService", ["get", "set", "remove"]);
    storage.get.and.resolveTo(null);
    storage.set.and.resolveTo(undefined);
    storage.remove.and.resolveTo(undefined);
    createToast = jasmine.createSpy("create").and.resolveTo({
      present: jasmine.createSpy("present").and.resolveTo(undefined)
    });

    await TestBed.configureTestingModule({
      imports: [PerfilPage],
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        { provide: ApiCommandoService, useValue: storage },
        { provide: ToastController, useValue: { create: createToast } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilPage);
    component = fixture.componentInstance;
  });

  afterEach(() => fixture.destroy());

  it("should create", () => expect(component).toBeTruthy());

  it("sair() apaga a sessão e volta para o login", async () => {
    const navigate = spyOn(TestBed.inject(Router), "navigate").and.resolveTo(true);
    await component.sair();
    expect(storage.remove).toHaveBeenCalledWith("token");
    expect(storage.remove).toHaveBeenCalledWith("user");
    expect(navigate).toHaveBeenCalledWith(["/login"]);
  });

  it("redirects to login when the profile has no stored token", async () => {
    const navigate = spyOn(TestBed.inject(Router), "navigate").and.resolveTo(true);
    await component.carregarPerfil();
    expect(storage.get).toHaveBeenCalledWith("token");
    expect(navigate).toHaveBeenCalledWith(["/login"]);
    expect(component.carregando).toBeFalse();
  });

  it("rejects a name shorter than two characters", async () => {
    component.nome = "A";
    await component.alterarPerfil();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "Informe um nome válido.", color: "warning"
    }));
    expect(component.salvando).toBeFalse();
  });

  it("rejects submission when no profile field has changed", async () => {
    component.usuario = {
      id: "user-1", name: "Igor", email: "igor@example.com",
      role: "USER", createdAt: "2026-01-01T00:00:00.000Z"
    };
    component.nome = "Igor";
    await component.alterarPerfil();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "Nenhuma alteração foi feita.", color: "warning"
    }));
    expect(component.salvando).toBeFalse();
  });

  it("requires the current password before changing the password", async () => {
    component.usuario = {
      id: "user-1", name: "Igor", email: "igor@example.com",
      role: "USER", createdAt: "2026-01-01T00:00:00.000Z"
    };
    component.nome = "Igor";
    component.senha = "nova-senha-segura-123";
    await component.alterarPerfil();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "Informe sua senha atual.", color: "warning"
    }));
    expect(component.salvando).toBeFalse();
  });

  it("rejects a new password shorter than 12 characters", async () => {
    component.usuario = {
      id: "user-1", name: "Igor", email: "igor@example.com",
      role: "USER", createdAt: "2026-01-01T00:00:00.000Z"
    };
    component.nome = "Igor";
    component.senhaAtual = "senha-atual";
    component.senha = "curta";
    await component.alterarPerfil();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "A nova senha precisa ter pelo menos 12 caracteres.", color: "warning"
    }));
    expect(component.salvando).toBeFalse();
  });

  it("rejects a new password exceeding 72 UTF-8 bytes", async () => {
    component.usuario = {
      id: "user-1", name: "Igor", email: "igor@example.com",
      role: "USER", createdAt: "2026-01-01T00:00:00.000Z"
    };
    component.nome = "Igor";
    component.senhaAtual = "senha-atual";
    component.senha = "á".repeat(37);
    await component.alterarPerfil();
    expect(createToast).toHaveBeenCalledWith(jasmine.objectContaining({
      message: "A nova senha deve ter no máximo 72 bytes em UTF-8.", color: "warning"
    }));
    expect(component.salvando).toBeFalse();
  });
});