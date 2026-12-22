import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonContent,
  IonInput,
  IonButton,
  IonLabel,
  IonImg
} from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ToastController } from '@ionic/angular';
import { ApiCommandoService } from '../api-commando.service';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonInput,
    IonButton,
    IonLabel,
    IonImg,
    FormsModule
  ]
})
export class RegisterPage {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  showPassword = false;
  showConfirmPassword = false;
  loading = false;

  private router = inject(Router);
  private toastController = inject(ToastController);
  private storage = inject(ApiCommandoService);

  async register(): Promise<void> {
    if (this.loading) return;

    const name = this.name.trim();
    const email = this.email.trim();

    if (!name || !email || !this.password || !this.confirmPassword) {
      await this.showToast('Preencha todos os campos.', 'warning');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      await this.showToast('Digite um e-mail válido.', 'warning');
      return;
    }

    if (this.password.length < 12) {
      await this.showToast(
        'A senha deve ter pelo menos 12 caracteres.',
        'warning'
      );
      return;
    }

    if (new TextEncoder().encode(this.password).length > 72) {
      await this.showToast(
        'A senha deve ter no máximo 72 bytes em UTF-8.',
        'warning'
      );
      return;
    }

    if (this.password !== this.confirmPassword) {
      await this.showToast('As senhas não coincidem.', 'warning');
      return;
    }

    this.loading = true;

    try {
      const response = await fetch(
        `${environment.apiBaseUrl}/auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            password: this.password
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || 'Não foi possível realizar o cadastro.'
        );
      }

      // Remove a sessão anterior após o cadastro ser confirmado.
      await this.storage.remove('token');
      await this.storage.remove('user');

      this.password = '';
      this.confirmPassword = '';
      this.showPassword = false;
      this.showConfirmPassword = false;

      await this.showToast(
        'Cadastro realizado com sucesso! Faça login.',
        'success'
      );

      await this.router.navigate(['/login']);

    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Não foi possível conectar ao servidor.';

      await this.showToast(message, 'danger');

    } finally {
      this.loading = false;
    }
  }

  async navigateToLogin(): Promise<void> {
    await this.router.navigate(['/login']);
  }

  private async showToast(
    message: string,
    color: 'success' | 'warning' | 'danger'
  ): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'bottom',
      color
    });

    await toast.present();
  }
}