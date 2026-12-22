import { Component, OnInit, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
  IonContent,
  IonInput,
  IonButton
} from "@ionic/angular";
import { environment } from "../../environments/environment";

@Component({
  selector: "app-recover",
  templateUrl: "./recover.page.html",
  styleUrls: ["./recover.page.scss"],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonInput,
    IonButton
  ]
})
export class RecoverPage implements OnInit {
  private readonly route = inject(ActivatedRoute);

  email = "";
  password = "";
  confirmPassword = "";
  token = "";
  message = "";
  isError = false;
  loading = false;

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get("token") ?? "";
  }

  async recoverPassword(): Promise<void> {
    if (this.loading) return;

    if (this.token) {
      await this.resetPassword();
      return;
    }

    const normalizedEmail = this.email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      this.setFeedback("Informe um endereço de e-mail válido.", true);
      return;
    }

    this.loading = true;
    this.message = "";

    try {
      const response = await fetch(`${environment.apiBaseUrl}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Não foi possível solicitar a recuperação.");
      }

      this.setFeedback(
        data.message || "Se o e-mail estiver cadastrado, você receberá instruções para redefinir a senha.",
        false
      );
    } catch (error: unknown) {
      this.setFeedback(
        error instanceof Error ? error.message : "Não foi possível conectar ao servidor.",
        true
      );
    } finally {
      this.loading = false;
    }
  }

  private async resetPassword(): Promise<void> {
    const passwordBytes = new TextEncoder().encode(this.password).length;
    if (this.password.length < 12 || passwordBytes > 72) {
      this.setFeedback("A senha deve ter pelo menos 12 caracteres e no máximo 72 bytes em UTF-8.", true);
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.setFeedback("As senhas não coincidem.", true);
      return;
    }

    this.loading = true;
    this.message = "";

    try {
      const response = await fetch(`${environment.apiBaseUrl}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: this.token, password: this.password })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Não foi possível redefinir a senha.");
      }

      this.setFeedback(
        data.message || "Senha redefinida com sucesso. Faça login.",
        false
      );
      this.password = "";
      this.confirmPassword = "";
      // Mantém o formulário de redefinição visível para que a confirmação
      // seja lida. O link "Voltar para o login" continua disponível abaixo.
    } catch (error: unknown) {
      this.setFeedback(
        error instanceof Error ? error.message : "Não foi possível conectar ao servidor.",
        true
      );
    } finally {
      this.loading = false;
    }
  }

  private setFeedback(message: string, isError: boolean): void {
    this.message = message;
    this.isError = isError;
  }
}